import random
import uuid
from datetime import timedelta
from decimal import Decimal

from django.db import transaction
from django.db.models import Q
from django.utils import timezone
from rest_framework.exceptions import APIException, NotFound, ValidationError

from authentication.models import Profile
from .models import Game, GameAnswer, Question


GAME_QUESTION_COUNT = 10
GAME_SESSION_LIFETIME = timedelta(hours=24)
MAX_HINTS_PER_GAME = 3

# Règles de score centralisées : utilisées par le moteur et l'administration.
SCORE_CORRECT_ANSWER = Decimal("80")
SCORE_WRONG_ANSWER = Decimal("-20")
SCORE_HINT_PENALTY = Decimal("-30")
SCORE_END_GAME_BONUS = Decimal("200")
SCORE_STREAK_BONUS = Decimal("50")
SCORE_STREAK_MIN_CONSECUTIVE = 3

EXPERIENCE_PARTICIPATION = 5
EXPERIENCE_STREAK_BONUS = 5
EXPERIENCE_STREAK_MIN_CONSECUTIVE = 3
EXPERIENCE_END_GAME_BONUS = 35
END_GAME_MIN_CORRECT = 7


class GameConflict(APIException):
    """Erreur 409 pour les actions incompatibles avec l'état courant d'une partie."""

    status_code = 409
    default_detail = "Cette action n'est pas valide pour l'état actuel de la partie."
    default_code = "game_conflict"


def public_question_data(game_answer):
    """Construit les données d'affichage sans inclure la réponse correcte."""
    question = game_answer.question

    # On récupère les options stockées dans la base
    options = list(game_answer.options_snapshot) if game_answer.options_snapshot else []

    # On mélange les options de façon aléatoire pour éviter qu'elles soient toujours au même endroit !
    random.shuffle(options)

    return {
        "question_code": question.code,
        "category": question.category.name,
        "text": game_answer.question_text,
        "question_type": game_answer.question_type_snapshot,
        "options": options,
        "source": question.source
    }


def current_game_answer(game):
    """Retourne la première question de la session qui attend une réponse."""
    return game.answers.filter(is_correct__isnull=True).select_related(
        "question",
        "question__category",
    ).order_by("position").first()


@transaction.atomic
def start_game(user=None):
    """Crée une session avec dix questions aléatoires et leurs instantanés pédagogiques."""
    now = timezone.now()
    # Les sessions anonymes expirées sont nettoyées lorsqu'une nouvelle partie démarre.
    Game.objects.filter(
        Q(user__isnull=True) | Q(is_completed=False),
        expires_at__lte=now,
    ).delete()

    if user and not Profile.objects.filter(user=user).exists():
        raise ValidationError({"profile": "Un profil joueur est requis pour enregistrer la progression."})

    questions = list(
        Question.objects.filter(
            is_active=True,
            category__is_active=True,
        ).select_related("category")
    )
    if len(questions) < GAME_QUESTION_COUNT:
        raise ValidationError(
            f"La banque doit contenir au moins {GAME_QUESTION_COUNT} questions actives."
        )

    selected_questions = random.sample(questions, GAME_QUESTION_COUNT)
    game = Game.objects.create(
        user=user,
        session_key=uuid.uuid4(),
        expires_at=now + GAME_SESSION_LIFETIME,
    )
    GameAnswer.objects.bulk_create(
        [
            GameAnswer(
                game=game,
                question=question,
                position=position,
                question_text=question.text,
                correct_answer=question.answer,
                question_type_snapshot=question.question_type,
                options_snapshot=question.options,
                hint_snapshot=question.hint,
                explanation_snapshot=question.explanation,
            )
            for position, question in enumerate(selected_questions, start=1)
        ]
    )

    first_answer = current_game_answer(game)
    return {
        "game_id": str(game.session_key),
        "total_questions": GAME_QUESTION_COUNT,
        "score": float(game.score),
        "question": public_question_data(first_answer),
    }


def get_game_for_request(game_id, request_user):
    """Charge une session et empêche un compte d'accéder à celle d'un autre."""
    try:
        game = Game.objects.get(session_key=game_id)
    except Game.DoesNotExist as error:
        raise NotFound("Cette partie n'existe plus ou a expiré.") from error

    if game.user_id and (
        not request_user.is_authenticated or game.user_id != request_user.id
    ):
        raise NotFound("Cette partie n'existe pas.")
    if (
        game.expires_at
        and game.expires_at <= timezone.now()
        and (game.user_id is None or not game.is_completed)
    ):
        game.delete()
        raise NotFound("Cette partie a expiré.")
    return game


def _qualifies_for_end_game_bonus(game, answers=None):
    """Vérifie les trois conditions communes du bonus de fin de partie."""
    answers = list(answers if answers is not None else game.answers.order_by("position"))
    return (
        game.is_completed
        and len(answers) == GAME_QUESTION_COUNT
        and all(answer.is_correct is not None for answer in answers)
        and sum(answer.is_correct is True for answer in answers) >= END_GAME_MIN_CORRECT
        and game.hints_used == 0
    )


def _experience_breakdown(game):
    """Calcule les EXP selon les règles de compétition équilibrée."""
    answers = list(game.answers.order_by("position"))
    all_questions_completed = (
        game.is_completed
        and len(answers) == GAME_QUESTION_COUNT
        and all(answer.is_correct is not None for answer in answers)
    )

    # Un seul bonus de fin : 10 réponses, au moins 7 correctes, aucun indice.
    end_game_bonus = EXPERIENCE_END_GAME_BONUS if _qualifies_for_end_game_bonus(game, answers) else 0

    # Le bonus de série est accordé une seule fois, dès trois bonnes réponses consécutives.
    consecutive_correct = 0
    has_streak_bonus = False
    for answer in answers:
        consecutive_correct = consecutive_correct + 1 if answer.is_correct else 0
        if consecutive_correct >= EXPERIENCE_STREAK_MIN_CONSECUTIVE:
            has_streak_bonus = True
            break

    breakdown = {
        "participation": EXPERIENCE_PARTICIPATION if all_questions_completed else 0,
        "end_game_bonus": end_game_bonus,
        "streak": EXPERIENCE_STREAK_BONUS if all_questions_completed and has_streak_bonus else 0,
    }
    breakdown["total"] = sum(breakdown.values())
    return breakdown


def _score_breakdown(game):
    """Détaille le score final à partir des réponses réellement enregistrées."""
    answers = list(game.answers.order_by("position"))
    correct_count = sum(answer.is_correct is True for answer in answers)
    wrong_count = sum(answer.is_correct is False for answer in answers)
    hint_count = sum(answer.hint_used for answer in answers)

    streak_length = 0
    streak_bonus_count = 0
    for answer in answers:
        if answer.is_correct is True:
            streak_length += 1
            if streak_length % SCORE_STREAK_MIN_CONSECUTIVE == 0:
                streak_bonus_count += 1
        else:
            streak_length = 0

    correct_points = correct_count * int(SCORE_CORRECT_ANSWER)
    wrong_penalties = wrong_count * int(SCORE_WRONG_ANSWER)
    hint_penalties = hint_count * int(SCORE_HINT_PENALTY)
    streak_bonus = streak_bonus_count * int(SCORE_STREAK_BONUS)
    end_game_bonus = int(SCORE_END_GAME_BONUS) if _qualifies_for_end_game_bonus(game, answers) else 0
    raw_total = correct_points + wrong_penalties + hint_penalties + streak_bonus + end_game_bonus

    return {
        "correct_answers": correct_count,
        "correct_points": correct_points,
        "wrong_answers": wrong_count,
        "wrong_penalties": wrong_penalties,
        "hints_used": hint_count,
        "hint_penalties": hint_penalties,
        "streak_bonus_count": streak_bonus_count,
        "streak_bonus": streak_bonus,
        "end_game_bonus": end_game_bonus,
        "total": max(0, raw_total),
    }


def _award_experience(game):
    """Calcule les bonus d'EXP confirmés et applique les montées de niveau."""
    breakdown = _experience_breakdown(game)
    experience = breakdown["total"]

    game.experience_earned = experience
    if not game.user_id:
        return

    profile = Profile.objects.select_for_update().get(user=game.user)
    profile.current_exp += experience
    profile.total_exp += experience
    while profile.current_exp >= profile.target_exp:
        profile.current_exp -= profile.target_exp
        profile.level += 1
    profile.save(update_fields=("current_exp", "level", "total_exp"))


def _finalize_game(game):
    """Clôture le score côté serveur et crédite l'EXP du compte, s'il existe."""
    # La session doit être marquée terminée avant de vérifier les critères du bonus.
    game.is_completed = True
    game.score = max(Decimal("0"), game.score)
    if _qualifies_for_end_game_bonus(game):
        game.score += SCORE_END_GAME_BONUS
    _award_experience(game)
    game.save(
        update_fields=("score", "is_completed", "experience_earned")
    )
    return SCORE_END_GAME_BONUS if _qualifies_for_end_game_bonus(game) else Decimal("0")


def _answer_response(game, game_answer, *, retry=False, score_delta=None, streak_bonus=0):
    result = {
        "is_correct": game_answer.is_correct,
        "correct_answer": game_answer.correct_answer,
        "explanation": game_answer.explanation_snapshot,
        "score": float(game.score),
        "game_completed": game.is_completed,
        "retry": retry,
        "score_delta": 0 if retry else int(
            score_delta if score_delta is not None else (
                SCORE_CORRECT_ANSWER if game_answer.is_correct else SCORE_WRONG_ANSWER
            )
        ),
        "streak_bonus": 0 if retry else int(streak_bonus),
    }
    if game.is_completed:
        result["experience_earned"] = game.experience_earned
        result["experience_breakdown"] = _experience_breakdown(game)
        result["score_breakdown"] = _score_breakdown(game)
        result["score_saved"] = bool(game.user_id)
    else:
        next_answer = current_game_answer(game)
        result["next_question"] = public_question_data(next_answer)
    return result


@transaction.atomic
def submit_game_answer(game, question_code, submitted_answer):
    """Enregistre au plus une réponse à la fois et termine la partie côté serveur."""
    game = Game.objects.select_for_update().get(pk=game.pk)
    game_answer = (
        game.answers.filter(question__code=question_code)
        .select_related("question")
        .first()
    )
    if game_answer is None:
        raise ValidationError({"question_code": "Cette question ne fait pas partie de cette partie."})

    normalized_answer = submitted_answer.strip().casefold()
    if game_answer.is_correct is not None:
        # Une répétition identique (par ex. après une coupure réseau) ne crédite rien deux fois.
        if game_answer.submitted_answer.strip().casefold() == normalized_answer:
            return _answer_response(game, game_answer, retry=True)
        raise GameConflict("Une réponse différente a déjà été enregistrée pour cette question.")

    if game.is_completed:
        raise ValidationError({"game_id": "Cette partie est déjà terminée."})

    current_answer = current_game_answer(game)
    if current_answer is None or current_answer.pk != game_answer.pk:
        raise GameConflict("Réponds d'abord à la question courante.")

    options = game_answer.options_snapshot
    if (
        game_answer.question_type_snapshot == Question.Type.MULTIPLE_CHOICE
        and normalized_answer not in {
        str(option).strip().casefold() for option in options
        }
    ):
        raise ValidationError({"answer": "Choisis une option proposée."})

    is_correct = normalized_answer == game_answer.correct_answer.strip().casefold()
    game_answer.submitted_answer = submitted_answer.strip()
    game_answer.is_correct = is_correct
    game_answer.save(update_fields=("submitted_answer", "is_correct"))

    score_delta = SCORE_CORRECT_ANSWER if is_correct else SCORE_WRONG_ANSWER
    streak_bonus = Decimal("0")
    if is_correct:
        recent_answers = game.answers.filter(
            position__lte=game_answer.position
        ).order_by("-position").values_list("is_correct", flat=True)
        consecutive_correct = 0
        for answer_is_correct in recent_answers:
            if answer_is_correct is not True:
                break
            consecutive_correct += 1
        if consecutive_correct and consecutive_correct % SCORE_STREAK_MIN_CONSECUTIVE == 0:
            streak_bonus = SCORE_STREAK_BONUS

    score_delta += streak_bonus
    game.score += score_delta
    game.save(update_fields=("score",))

    if current_game_answer(game) is None:
        score_delta += _finalize_game(game)

    return _answer_response(
        game,
        game_answer,
        score_delta=score_delta,
        streak_bonus=streak_bonus,
    )


@transaction.atomic
def abandon_game(game):
    """Supprime une session inachevée sans score enregistré ni EXP attribuée."""
    game = Game.objects.select_for_update().get(pk=game.pk)
    if game.is_completed:
        raise ValidationError({"game_id": "Une partie terminée ne peut pas être abandonnée."})
    game.delete()
    return {"abandoned": True}


@transaction.atomic
def request_game_hint(game, question_code):
    """Applique la pénalité de 30 points une seule fois avant de révéler l'indice."""
    game = Game.objects.select_for_update().get(pk=game.pk)
    if game.is_completed:
        raise ValidationError({"game_id": "Cette partie est déjà terminée."})

    current_answer = current_game_answer(game)
    if current_answer is None or current_answer.question.code != question_code:
        raise GameConflict("Un indice est disponible uniquement pour la question courante.")

    hint_penalty_applied = False
    if not current_answer.hint_used:
        if game.hints_used >= MAX_HINTS_PER_GAME:
            raise ValidationError({"game_id": "Les trois indices de cette partie ont déjà été utilisés."})
        if not current_answer.hint_snapshot:
            raise ValidationError({"question_code": "Aucun indice n'est disponible pour cette question."})
        current_answer.hint_used = True
        current_answer.save(update_fields=("hint_used",))
        game.hints_used += 1
        game.score += SCORE_HINT_PENALTY
        hint_penalty_applied = True
        game.save(update_fields=("hints_used", "score"))

    if not current_answer.disabled_options and (
        current_answer.question_type_snapshot == Question.Type.MULTIPLE_CHOICE
    ):
        wrong_option_indices = [
            index
            for index, option in enumerate(current_answer.options_snapshot)
            if str(option).strip().casefold()
            != current_answer.correct_answer.strip().casefold()
        ]
        current_answer.disabled_options = random.sample(
            wrong_option_indices,
            min(2, len(wrong_option_indices)),
        )
        current_answer.save(update_fields=("disabled_options",))

    return {
        "hint": current_answer.hint_snapshot,
        "score": float(game.score),
        "hint_used": True,
        "score_delta": int(SCORE_HINT_PENALTY) if hint_penalty_applied else 0,
        "disabled_options": current_answer.disabled_options,
    }
