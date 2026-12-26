from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from authentication.models import Profile, User
from .models import Category, Game, GameAnswer, Question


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
        self.assertEqual(answer.data["score"], 1150)
        self.assertEqual(answer.data["experience_earned"], 45)
        self.assertEqual(
            answer.data["experience_breakdown"],
            {
                "participation": 5,
                "end_game_bonus": 35,
                "streak": 5,
                "total": 45,
            },
        )
        self.assertTrue(answer.data["score_saved"])
        self.profile.refresh_from_db()
        self.assertEqual(self.profile.current_exp, 45)
        self.assertEqual(Game.objects.get(session_key=game_id).score, 1150)

    def _build_completed_game_for_xp(self, correct_count, hints_used=0):
        game = Game.objects.create(user=self.user, is_completed=True, hints_used=hints_used)
        GameAnswer.objects.bulk_create([
            GameAnswer(
                game=game,
                question=question,
                position=index + 1,
                question_text=question.text,
                correct_answer=question.answer,
                question_type_snapshot=Question.Type.MULTIPLE_CHOICE,
                options_snapshot=question.options,
                is_correct=index < correct_count,
            )
            for index, question in enumerate(self.questions)
        ])
        return game

    def test_end_game_bonus_requires_seven_correct_answers_and_no_hint(self):
        from .game_services import _experience_breakdown

        seven_correct = self._build_completed_game_for_xp(7)
        six_correct = self._build_completed_game_for_xp(6)
        seven_with_hint = self._build_completed_game_for_xp(7, hints_used=1)

        self.assertEqual(_experience_breakdown(seven_correct)["end_game_bonus"], 35)
        self.assertEqual(_experience_breakdown(six_correct)["end_game_bonus"], 0)
        self.assertEqual(_experience_breakdown(seven_with_hint)["end_game_bonus"], 0)

    def test_score_end_game_bonus_uses_the_same_seven_correct_rule(self):
        from .game_services import _finalize_game

        seven_correct = self._build_completed_game_for_xp(7)
        six_correct = self._build_completed_game_for_xp(6)
        seven_with_hint = self._build_completed_game_for_xp(7, hints_used=1)

        _finalize_game(seven_correct)
        _finalize_game(six_correct)
        _finalize_game(seven_with_hint)

        seven_correct.refresh_from_db()
        six_correct.refresh_from_db()
        seven_with_hint.refresh_from_db()
        self.assertEqual(seven_correct.score, 200)
        self.assertEqual(six_correct.score, 0)
        self.assertEqual(seven_with_hint.score, 0)

    def test_incomplete_game_does_not_award_experience(self):
        start = self.start_game(authenticated=True)
        game_id = start.data["game_id"]
        question = start.data["question"]
        question_record = next(
            item for item in self.questions if item.code == question["question_code"]
        )
        self.client.post(
            reverse("game-answer"),
            {
                "game_id": game_id,
                "question_code": question["question_code"],
                "answer": question_record.answer,
            },
            format="json",
        )

        self.profile.refresh_from_db()
        game = Game.objects.get(session_key=game_id)
        self.assertFalse(game.is_completed)
        self.assertEqual(game.experience_earned, 0)
        self.assertEqual(self.profile.total_exp, 0)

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
        self.assertEqual(game.score, -30)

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


class AdminApiTests(APITestCase):
    """Vérifie que les données d'administration sont réservées au staff."""

    def setUp(self):
        self.staff_user = User.objects.create_user(
            username="admin",
            email="admin@example.com",
            password="MotDePasse-Solide-2026",
            is_staff=True,
        )
        self.player = User.objects.create_user(
            username="joueur-admin-test",
            email="joueur-admin-test@example.com",
            password="MotDePasse-Solide-2026",
        )
        self.profile = Profile.objects.create(
            user=self.player,
            full_name="Joueur Administration",
            level=3,
            current_exp=20,
            total_exp=220,
        )

    def test_regular_player_cannot_access_admin_dashboard(self):
        self.client.force_authenticate(user=self.player)
        response = self.client.get(reverse("admin-dashboard"))
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_staff_can_access_admin_dashboard(self):
        self.client.force_authenticate(user=self.staff_user)
        response = self.client.get(reverse("admin-dashboard"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["counts"]["players"], 1)
        self.assertEqual(response.data["total_experience"], 220)

    def test_staff_can_search_player_directory(self):
        self.client.force_authenticate(user=self.staff_user)
        response = self.client.get(
            reverse("admin-players"),
            {"search": "Joueur Administration"},
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["results"][0]["username"], "joueur-admin-test")

    def test_regular_player_cannot_access_player_directory(self):
        self.client.force_authenticate(user=self.player)
        response = self.client.get(reverse("admin-players"))
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_staff_can_view_player_detail_and_edit_profile_fields(self):
        self.client.force_authenticate(user=self.staff_user)
        url = reverse("admin-player-detail", args=[self.profile.pk])
        detail = self.client.get(url)
        self.assertEqual(detail.status_code, status.HTTP_200_OK)
        self.assertEqual(detail.data["username"], "joueur-admin-test")
        self.assertEqual(detail.data["total_exp"], 220)

        updated = self.client.patch(
            url,
            {"full_name": "Nom corrigé", "country": "Niger", "bio": "Profil vérifié"},
            format="json",
        )
        self.assertEqual(updated.status_code, status.HTTP_200_OK)
        self.profile.refresh_from_db()
        self.assertEqual(self.profile.full_name, "Nom corrigé")
        self.assertEqual(self.profile.country, "Niger")
        self.assertEqual(self.profile.bio, "Profil vérifié")

    def test_regular_player_cannot_view_player_detail(self):
        self.client.force_authenticate(user=self.player)
        response = self.client.get(
            reverse("admin-player-detail", args=[self.profile.pk])
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_staff_cannot_suspend_a_player(self):
        self.client.force_authenticate(user=self.staff_user)
        response = self.client.patch(
            reverse("admin-player-detail", args=[self.profile.pk]),
            {"is_active": False},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.player.refresh_from_db()
        self.assertTrue(self.player.is_active)

    def test_superuser_can_suspend_and_reactivate_a_player(self):
        superuser = User.objects.create_superuser(
            username="root-admin",
            email="root@example.com",
            password="MotDePasse-Solide-2026",
        )
        self.client.force_authenticate(user=superuser)
        url = reverse("admin-player-detail", args=[self.profile.pk])

        suspended = self.client.patch(url, {"is_active": False}, format="json")
        self.assertEqual(suspended.status_code, status.HTTP_200_OK)
        self.assertFalse(suspended.data["is_active"])

        reactivated = self.client.patch(url, {"is_active": True}, format="json")
        self.assertEqual(reactivated.status_code, status.HTTP_200_OK)
        self.assertTrue(reactivated.data["is_active"])

    def test_admin_cannot_modify_another_staff_account(self):
        other_staff = User.objects.create_user(
            username="other-admin",
            email="other-admin@example.com",
            password="MotDePasse-Solide-2026",
            is_staff=True,
        )
        other_profile = Profile.objects.create(
            user=other_staff,
            full_name="Autre administrateur",
        )
        self.client.force_authenticate(user=self.staff_user)
        response = self.client.patch(
            reverse("admin-player-detail", args=[other_profile.pk]),
            {"full_name": "Modification interdite"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


class AdminContentApiTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            username="content-admin", email="content-admin@example.com",
            password="MotDePasse-Solide-2026", is_staff=True,
        )
        self.player = User.objects.create_user(
            username="content-player", email="content-player@example.com",
            password="MotDePasse-Solide-2026",
        )
        self.category = Category.objects.create(
            name="Histoire", slug="histoire", description="Histoire du Niger"
        )

    def test_staff_can_create_category(self):
        self.client.force_authenticate(user=self.admin)
        response = self.client.post(
            reverse("admin-categories"),
            {"name": "Géographie", "description": "Pays et territoires"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(Category.objects.filter(name="Géographie").exists())

    def test_staff_can_create_and_edit_question(self):
        self.client.force_authenticate(user=self.admin)
        response = self.client.post(
            reverse("admin-questions"),
            {
                "code": "capitale-niger-admin",
                "text": "Quelle est la capitale du Niger ?",
                "question_type": Question.Type.MULTIPLE_CHOICE,
                "answer": "Niamey",
                "options": ["Niamey", "Maradi", "Zinder"],
                "category": self.category.pk,
                "hint": "C'est la capitale.",
                "explanation": "Niamey est la capitale du Niger.",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        question = Question.objects.get(code="capitale-niger-admin")
        edited = self.client.patch(
            reverse("admin-question-detail", args=[question.pk]),
            {"is_active": False},
            format="json",
        )
        self.assertEqual(edited.status_code, status.HTTP_200_OK)
        question.refresh_from_db()
        self.assertFalse(question.is_active)

    def test_invalid_multiple_choice_question_is_rejected(self):
        self.client.force_authenticate(user=self.admin)
        response = self.client.post(
            reverse("admin-questions"),
            {
                "code": "qcm-invalide",
                "text": "Question invalide ?",
                "question_type": Question.Type.MULTIPLE_CHOICE,
                "answer": "Bonne réponse",
                "options": ["Option A", "Option B"],
                "category": self.category.pk,
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(Question.objects.filter(code="qcm-invalide").exists())

    def test_regular_player_cannot_access_content_management(self):
        self.client.force_authenticate(user=self.player)
        categories = self.client.get(reverse("admin-categories"))
        questions = self.client.get(reverse("admin-questions"))
        self.assertEqual(categories.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(questions.status_code, status.HTTP_403_FORBIDDEN)


class AdminGamesApiTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            username="game-admin", email="game-admin@example.com",
            password="MotDePasse-Solide-2026", is_staff=True,
        )
        self.player = User.objects.create_user(
            username="game-player", email="game-player@example.com",
            password="MotDePasse-Solide-2026",
        )
        self.profile = Profile.objects.create(user=self.player, full_name="Joueur Historique")
        category = Category.objects.create(name="Sciences", slug="sciences")
        self.question = Question.objects.create(
            code="planete-bleue",
            category=category,
            text="Quelle planète est surnommée la planète bleue ?",
            answer="Terre",
            options=["Terre", "Mars"],
        )
        self.game = Game.objects.create(
            user=self.player,
            score=80,
            experience_earned=10,
            is_completed=True,
        )
        GameAnswer.objects.create(
            game=self.game,
            question=self.question,
            position=1,
            submitted_answer="Terre",
            is_correct=True,
            question_text=self.question.text,
            correct_answer="Terre",
            question_type_snapshot=Question.Type.MULTIPLE_CHOICE,
            options_snapshot=["Terre", "Mars"],
            explanation_snapshot="La Terre est surnommée la planète bleue.",
        )

    def test_staff_can_list_and_inspect_game_answers(self):
        self.client.force_authenticate(user=self.admin)
        listing = self.client.get(reverse("admin-games"), {"status": "completed"})
        self.assertEqual(listing.status_code, status.HTTP_200_OK)
        self.assertEqual(listing.data["count"], 1)
        self.assertEqual(listing.data["results"][0]["player"], "Joueur Historique")

        detail = self.client.get(reverse("admin-game-detail", args=[self.game.pk]))
        self.assertEqual(detail.status_code, status.HTTP_200_OK)
        self.assertEqual(detail.data["correct_answers"], 1)
        self.assertEqual(detail.data["answers"][0]["submitted_answer"], "Terre")

    def test_regular_player_cannot_access_game_administration(self):
        self.client.force_authenticate(user=self.player)
        listing = self.client.get(reverse("admin-games"))
        detail = self.client.get(reverse("admin-game-detail", args=[self.game.pk]))
        self.assertEqual(listing.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(detail.status_code, status.HTTP_403_FORBIDDEN)


class AdminProgressAndRolesTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser(
            username="root", email="root@example.com", password="Strong-Password-2026"
        )
        self.player = User.objects.create_user(
            username="joueur-role", email="joueur-role@example.com", password="Strong-Password-2026"
        )
        self.profile = Profile.objects.create(user=self.player, full_name="Joueur Rôle")
        self.staff = User.objects.create_user(
            username="moderateur", email="moderateur@example.com",
            password="Strong-Password-2026", is_staff=True,
        )

    def test_progress_and_settings_are_available_to_staff(self):
        self.client.force_authenticate(user=self.staff)
        progress = self.client.get(reverse("admin-progress"))
        settings_response = self.client.get(reverse("admin-game-settings"))
        self.assertEqual(progress.status_code, status.HTTP_200_OK)
        self.assertEqual(settings_response.status_code, status.HTTP_200_OK)
        self.assertEqual(settings_response.data["score"]["end_game_bonus"], 200)
        self.assertEqual(settings_response.data["experience"]["end_game_bonus"], 35)

    def test_progress_endpoint_returns_paginated_players_and_global_totals(self):
        for index in range(25):
            user = User.objects.create_user(
                username=f"progress-player-{index}",
                email=f"progress-player-{index}@example.com",
                password="Strong-Password-2026",
            )
            Profile.objects.create(user=user, full_name=f"Progression {index}")

        self.client.force_authenticate(user=self.staff)
        response = self.client.get(reverse("admin-progress"), {"page": 2})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 26)
        self.assertIsNotNone(response.data["previous"])
        self.assertIsNone(response.data["next"])
        self.assertEqual(len(response.data["results"]["results"]), 1)
        self.assertEqual(response.data["results"]["totals"]["players"], 26)

    def test_only_superuser_can_grant_and_revoke_staff_role(self):
        self.client.force_authenticate(user=self.staff)
        denied = self.client.patch(
            reverse("admin-role-detail", args=[self.player.pk]),
            {"is_staff": True}, format="json",
        )
        self.assertEqual(denied.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.admin)
        granted = self.client.patch(
            reverse("admin-role-detail", args=[self.player.pk]),
            {"is_staff": True}, format="json",
        )
        self.assertEqual(granted.status_code, status.HTTP_200_OK)
        self.player.refresh_from_db()
        self.assertTrue(self.player.is_staff)

    def test_superuser_cannot_change_own_role_or_demote_another_superuser(self):
        self.client.force_authenticate(user=self.admin)
        own_change = self.client.patch(
            reverse("admin-role-detail", args=[self.admin.pk]),
            {"is_staff": False}, format="json",
        )
        self.assertEqual(own_change.status_code, status.HTTP_400_BAD_REQUEST)
        other_root = User.objects.create_superuser(
            username="root-two", email="root-two@example.com", password="Strong-Password-2026"
        )
        protected = self.client.patch(
            reverse("admin-role-detail", args=[other_root.pk]),
            {"is_staff": False}, format="json",
        )
        self.assertEqual(protected.status_code, status.HTTP_403_FORBIDDEN)
