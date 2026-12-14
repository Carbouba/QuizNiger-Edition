from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from authentication.models import Profile, User
from .models import Category, Game, Question


class GameApiTests(APITestCase):
    """Vérifie le flux serveur : sélection, indice, réponse unique et score final."""

    def setUp(self):
        self.user = User.objects.create_user(
            username="joueur",
            email="joueur@example.com",
            password="MotDePasse-Solide-2026",
        )
        self.profile = Profile.objects.create(
            user=self.user,
            full_name="Joueur Test",
        )
        category = Category.objects.create(name="Géographie", slug="geographie")
        self.questions = [
            Question.objects.create(
                code=f"question-{index}",
                category=category,
                text=f"Question numéro {index} ?",
                answer=f"Réponse {index}",
                options=[f"Réponse {index}", f"Autre réponse {index}"],
                hint=f"Indice {index}",
                explanation=f"Explication {index}",
            )
            for index in range(10)
        ]

    def start_game(self, *, authenticated=False):
        if authenticated:
            self.client.force_authenticate(user=self.user)
        return self.client.post(reverse("game-start"), {}, format="json")

    def test_authenticated_game_scores_and_awards_experience_on_server(self):
        start = self.start_game(authenticated=True)
        self.assertEqual(start.status_code, status.HTTP_201_CREATED)
        game_id = start.data["game_id"]
        question = start.data["question"]
        self.assertNotIn("answer", question)
        self.assertNotIn("hint", question)

        for _ in range(10):
            answer = self.client.post(
                reverse("game-answer"),
                {
                    "game_id": game_id,
                    "question_code": question["question_code"],
                    "answer": next(
                        item.answer
                        for item in self.questions
                        if item.code == question["question_code"]
                    ),
                },
                format="json",
            )
            self.assertEqual(answer.status_code, status.HTTP_200_OK)
            self.assertTrue(answer.data["is_correct"])
            if answer.data["game_completed"]:
                break
            question = answer.data["next_question"]

        self.assertTrue(answer.data["game_completed"])
        self.assertEqual(answer.data["score"], 1000)
        self.assertEqual(answer.data["experience_earned"], 45)
        self.assertEqual(
            answer.data["experience_breakdown"],
            {
                "participation": 5,
                "no_hint": 0,
                "streak": 5,
                "more_than_five": 0,
                "perfect": 35,
                "total": 45,
            },
        )
        self.assertTrue(answer.data["score_saved"])
        self.profile.refresh_from_db()
        self.assertEqual(self.profile.current_exp, 45)
        self.assertEqual(Game.objects.get(session_key=game_id).score, 1000)

    def test_answer_retry_is_idempotent_but_a_second_attempt_is_rejected(self):
        start = self.start_game()
        game_id = start.data["game_id"]
        question = start.data["question"]
        question_record = next(
            item for item in self.questions if item.code == question["question_code"]
        )
        payload = {
            "game_id": game_id,
            "question_code": question["question_code"],
            "answer": question_record.options[1],
        }

        first_response = self.client.post(
            reverse("game-answer"),
            payload,
            format="json",
        )
        retry_response = self.client.post(
            reverse("game-answer"),
            payload,
            format="json",
        )
        changed_attempt = self.client.post(
            reverse("game-answer"),
            {**payload, "answer": "Texte non proposé"},
            format="json",
        )

        self.assertEqual(first_response.status_code, status.HTTP_200_OK)
        self.assertFalse(first_response.data["is_correct"])
        self.assertEqual(retry_response.status_code, status.HTTP_200_OK)
        self.assertTrue(retry_response.data["retry"])
        self.assertEqual(changed_attempt.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(
            Game.objects.get(session_key=game_id).answers.filter(is_correct=False).count(),
            1,
        )

    def test_hint_penalty_is_applied_once(self):
        start = self.start_game()
        game_id = start.data["game_id"]
        question_code = start.data["question"]["question_code"]
        payload = {"game_id": game_id, "question_code": question_code}

        first_hint = self.client.post(reverse("game-hint"), payload, format="json")
        repeated_hint = self.client.post(reverse("game-hint"), payload, format="json")
        game = Game.objects.get(session_key=game_id)

        self.assertEqual(first_hint.status_code, status.HTTP_200_OK)
        self.assertEqual(repeated_hint.status_code, status.HTTP_200_OK)
        self.assertEqual(game.hints_used, 1)
        self.assertEqual(game.score, -0.5)

    def test_hint_removes_wrong_options_without_changing_them_on_retry(self):
        start = self.start_game()
        game_id = start.data["game_id"]
        question = start.data["question"]
        payload = {
            "game_id": game_id,
            "question_code": question["question_code"],
        }

        first = self.client.post(reverse("game-hint"), payload, format="json")
        repeated = self.client.post(reverse("game-hint"), payload, format="json")
        options = next(
            item.options for item in self.questions
            if item.code == question["question_code"]
        )
        answer_index = next(
            index for index, option in enumerate(options)
            if option == next(
                item.answer for item in self.questions
                if item.code == question["question_code"]
            )
        )

        self.assertEqual(first.status_code, status.HTTP_200_OK)
        self.assertEqual(first.data["disabled_options"], repeated.data["disabled_options"])
        self.assertNotIn(answer_index, first.data["disabled_options"])

    def test_free_text_question_accepts_a_typed_answer(self):
        Question.objects.update(question_type=Question.Type.FREE_TEXT, options=[])
        start = self.start_game()
        game_id = start.data["game_id"]
        question = start.data["question"]
        self.assertEqual(question["question_type"], Question.Type.FREE_TEXT)
        response = self.client.post(
            reverse("game-answer"),
            {
                "game_id": game_id,
                "question_code": question["question_code"],
                "answer": next(
                    item.answer for item in self.questions
                    if item.code == question["question_code"]
                ),
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["is_correct"])

    def test_only_three_distinct_hints_can_be_used_in_one_game(self):
        start = self.start_game()
        game_id = start.data["game_id"]
        question = start.data["question"]

        for _ in range(3):
            hint = self.client.post(
                reverse("game-hint"),
                {
                    "game_id": game_id,
                    "question_code": question["question_code"],
                },
                format="json",
            )
            self.assertEqual(hint.status_code, status.HTTP_200_OK)
            question_record = next(
                item for item in self.questions
                if item.code == question["question_code"]
            )
            answer = self.client.post(
                reverse("game-answer"),
                {
                    "game_id": game_id,
                    "question_code": question["question_code"],
                    "answer": question_record.answer,
                },
                format="json",
            )
            question = answer.data["next_question"]

        fourth_hint = self.client.post(
            reverse("game-hint"),
            {
                "game_id": game_id,
                "question_code": question["question_code"],
            },
            format="json",
        )
        self.assertEqual(fourth_hint.status_code, status.HTTP_400_BAD_REQUEST)

    def test_anonymous_completed_game_does_not_save_profile_score(self):
        start = self.start_game()
        game_id = start.data["game_id"]
        question = start.data["question"]

        for _ in range(10):
            answer = self.client.post(
                reverse("game-answer"),
                {
                    "game_id": game_id,
                    "question_code": question["question_code"],
                    "answer": next(
                        item.answer
                        for item in self.questions
                        if item.code == question["question_code"]
                    ),
                },
                format="json",
            )
            if answer.data["game_completed"]:
                break
            question = answer.data["next_question"]

        self.assertTrue(answer.data["game_completed"])
        self.assertFalse(answer.data["score_saved"])
        self.assertIsNone(Game.objects.get(session_key=game_id).user)
