from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from authentication.models import Profile, User
from .models import Category, Game, Question


class GameAbandonApiTests(APITestCase):
    """Un abandon ne doit ni finaliser une partie ni attribuer de récompense."""

    def setUp(self):
        self.user = User.objects.create_user(
            username="abandon-test",
            email="abandon-test@example.com",
            password="Strong-Test-Password-2026",
        )
        self.profile = Profile.objects.create(
            user=self.user,
            full_name="Joueur abandon",
        )
        category = Category.objects.create(
            name="Catégorie abandon",
            slug="categorie-abandon",
        )
        self.questions = [
            Question.objects.create(
                code=f"abandon-question-{index}",
                category=category,
                text=f"Question {index} ?",
                answer=f"Correct {index}",
                options=[f"Correct {index}", f"Incorrect {index}"],
                hint=f"Indice {index}",
            )
            for index in range(10)
        ]
        self.client.force_authenticate(user=self.user)

    def test_abandoned_game_is_deleted_without_score_or_experience(self):
        started = self.client.post(reverse("game-start"), {}, format="json")
        self.assertEqual(started.status_code, status.HTTP_201_CREATED)
        game_id = started.data["game_id"]
        first_question = started.data["question"]

        question = next(
            item for item in self.questions
            if item.code == first_question["question_code"]
        )
        answered = self.client.post(
            reverse("game-answer"),
            {
                "game_id": game_id,
                "question_code": question.code,
                "answer": question.answer,
            },
            format="json",
        )
        self.assertEqual(answered.status_code, status.HTTP_200_OK)
        self.assertEqual(answered.data["score"], 80)
        self.assertEqual(answered.data["score_delta"], 80)
        self.assertFalse(answered.data["game_completed"])

        next_question = answered.data["next_question"]
        abandoned = self.client.post(
            reverse("game-abandon"),
            {
                "game_id": game_id,
                "question_code": next_question["question_code"],
            },
            format="json",
        )

        self.assertEqual(abandoned.status_code, status.HTTP_200_OK)
        self.assertEqual(abandoned.data, {"abandoned": True})
        self.assertFalse(Game.objects.filter(session_key=game_id).exists())

        self.profile.refresh_from_db()
        self.assertEqual(self.profile.current_exp, 0)
        self.assertEqual(self.profile.total_exp, 0)
        self.assertFalse(Game.objects.filter(user=self.user, is_completed=True).exists())

    def test_hint_penalty_is_reported_only_once(self):
        started = self.client.post(reverse("game-start"), {}, format="json")
        game_id = started.data["game_id"]
        question_code = started.data["question"]["question_code"]
        payload = {"game_id": game_id, "question_code": question_code}

        first_hint = self.client.post(reverse("game-hint"), payload, format="json")
        repeated_hint = self.client.post(reverse("game-hint"), payload, format="json")

        self.assertEqual(first_hint.status_code, status.HTTP_200_OK)
        self.assertEqual(first_hint.data["score_delta"], -30)
        self.assertEqual(repeated_hint.status_code, status.HTTP_200_OK)
        self.assertEqual(repeated_hint.data["score_delta"], 0)
        game = Game.objects.get(session_key=game_id)
        self.assertEqual(game.hints_used, 1)
        self.assertEqual(game.score, -30)

    def test_answer_retry_does_not_return_an_extra_score_delta(self):
        started = self.client.post(reverse("game-start"), {}, format="json")
        game_id = started.data["game_id"]
        question = started.data["question"]
        question_record = next(
            item for item in self.questions
            if item.code == question["question_code"]
        )
        payload = {
            "game_id": game_id,
            "question_code": question["question_code"],
            "answer": question_record.answer,
        }

        first = self.client.post(reverse("game-answer"), payload, format="json")
        retry = self.client.post(reverse("game-answer"), payload, format="json")

        self.assertEqual(first.status_code, status.HTTP_200_OK)
        self.assertEqual(first.data["score_delta"], 80)
        self.assertEqual(retry.status_code, status.HTTP_200_OK)
        self.assertTrue(retry.data["retry"])
        self.assertEqual(retry.data["score_delta"], 0)
        game = Game.objects.get(session_key=game_id)
        self.assertEqual(game.score, 80)
