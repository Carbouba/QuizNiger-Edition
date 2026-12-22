from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from authentication.models import Profile, User
from .models import Category, Question


class ScoreStreakBonusTests(APITestCase):
    """Les séries ajoutent des points sans modifier les règles d'EXP."""

    def setUp(self):
        self.user = User.objects.create_user(
            username="score-streak",
            email="score-streak@example.com",
            password="Strong-Test-Password-2026",
        )
        Profile.objects.create(user=self.user, full_name="Joueur série")
        category = Category.objects.create(
            name="Catégorie séries",
            slug="categorie-series",
        )
        self.questions = [
            Question.objects.create(
                code=f"score-streak-question-{index}",
                category=category,
                text=f"Question {index} ?",
                answer=f"Bonne réponse {index}",
                options=[f"Bonne réponse {index}", f"Mauvaise réponse {index}"],
                hint=f"Indice {index}",
            )
            for index in range(10)
        ]
        self.client.force_authenticate(user=self.user)

    def start_game(self):
        response = self.client.post(reverse("game-start"), {}, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        return response.data["game_id"], response.data["question"]

    def answer(self, game_id, question, correct=True):
        record = Question.objects.get(code=question["question_code"])
        answer = record.answer if correct else record.options[1]
        return self.client.post(
            reverse("game-answer"),
            {
                "game_id": game_id,
                "question_code": record.code,
                "answer": answer,
            },
            format="json",
        )

    def test_perfect_game_exceeds_old_1000_point_limit(self):
        game_id, question = self.start_game()
        deltas = []
        result = None

        for position in range(10):
            result = self.answer(game_id, question)
            self.assertEqual(result.status_code, status.HTTP_200_OK)
            deltas.append(result.data["score_delta"])
            if position < 9:
                question = result.data["next_question"]

        self.assertEqual(result.data["score"], 1150)
        self.assertEqual(deltas, [80, 80, 130, 80, 80, 130, 80, 80, 130, 280])
        self.assertEqual(
            result.data["score_breakdown"],
            {
                "correct_answers": 10,
                "correct_points": 800,
                "wrong_answers": 0,
                "wrong_penalties": 0,
                "hints_used": 0,
                "hint_penalties": 0,
                "streak_bonus_count": 3,
                "streak_bonus": 150,
                "end_game_bonus": 200,
                "total": 1150,
            },
        )
        self.assertEqual(result.data["experience_breakdown"]["total"], 45)

    def test_using_hint_removes_end_game_bonus_but_keeps_streak_bonus(self):
        game_id, question = self.start_game()
        hint = self.client.post(
            reverse("game-hint"),
            {"game_id": game_id, "question_code": question["question_code"]},
            format="json",
        )
        self.assertEqual(hint.status_code, status.HTTP_200_OK)
        self.assertEqual(hint.data["score_delta"], -30)

        result = None
        for position in range(10):
            result = self.answer(game_id, question)
            self.assertEqual(result.status_code, status.HTTP_200_OK)
            if position < 9:
                question = result.data["next_question"]

        self.assertEqual(result.data["score"], 920)
        self.assertEqual(result.data["score_breakdown"]["hint_penalties"], -30)
        self.assertEqual(result.data["score_breakdown"]["streak_bonus"], 150)
        self.assertEqual(result.data["score_breakdown"]["end_game_bonus"], 0)
        self.assertEqual(result.data["experience_breakdown"]["total"], 10)

    def test_wrong_answer_breaks_score_streak(self):
        game_id, question = self.start_game()
        deltas = []

        for position in range(8):
            result = self.answer(game_id, question, correct=(position != 4))
            self.assertEqual(result.status_code, status.HTTP_200_OK)
            deltas.append(result.data["score_delta"])
            if position < 7:
                question = result.data["next_question"]

        self.assertEqual(deltas, [80, 80, 130, 80, -20, 80, 80, 130])
