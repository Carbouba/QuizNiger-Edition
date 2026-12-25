from decimal import Decimal
from datetime import timedelta

from django.utils import timezone

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from authentication.models import Profile, User
from .models import Game
from .social_serializers import OwnProfileSerializer, PublicProfileSerializer, leaderboard_queryset


class CareerScoreTests(APITestCase):
    """Le score de carrière additionne chaque partie terminée une seule fois."""

    def setUp(self):
        self.user = User.objects.create_user(
            username="joueur-carriere",
            email="joueur-carriere@example.com",
            password="MotDePasse-Solide-2026",
        )
        self.profile = Profile.objects.create(
            user=self.user,
            full_name="Joueur Carrière",
        )

    def test_profile_serializers_expose_sum_of_completed_games_and_keep_best_score(self):
        Game.objects.create(user=self.user, score=Decimal("850"), is_completed=True)
        Game.objects.create(user=self.user, score=Decimal("920"), is_completed=True)
        Game.objects.create(user=self.user, score=Decimal("500"), is_completed=False)

        own_data = OwnProfileSerializer(self.profile).data
        public_data = PublicProfileSerializer(self.profile).data

        self.assertEqual(Decimal(str(own_data["total_score"])), Decimal("1770"))
        self.assertEqual(Decimal(str(public_data["total_score"])), Decimal("1770"))
        self.assertEqual(Decimal(str(own_data["best_score"])), Decimal("920"))
        self.assertEqual(own_data["total_play"], 2)

    def test_leaderboard_queryset_exposes_career_score_without_changing_xp_ordering(self):
        Game.objects.create(user=self.user, score=Decimal("850"), is_completed=True)
        Game.objects.create(user=self.user, score=Decimal("920"), is_completed=True)

        profile = leaderboard_queryset().get(pk=self.profile.pk)

        self.assertEqual(profile.total_score, Decimal("1770"))
        self.assertEqual(profile.best_score, Decimal("920"))


    def test_weekly_leaderboard_uses_xp_from_completed_games_in_current_week(self):
        local_now = timezone.localtime(timezone.now())
        week_start = (local_now - timedelta(days=local_now.weekday())).replace(
            hour=0, minute=0, second=0, microsecond=0
        )
        this_week = week_start + timedelta(hours=1)
        last_week = week_start - timedelta(seconds=1)
        recent_game = Game.objects.create(
            user=self.user,
            score=Decimal("800"),
            experience_earned=25,
            is_completed=True,
        )
        old_game = Game.objects.create(
            user=self.user,
            score=Decimal("900"),
            experience_earned=40,
            is_completed=True,
        )
        Game.objects.filter(pk=recent_game.pk).update(played_at=this_week)
        Game.objects.filter(pk=old_game.pk).update(played_at=last_week)
        response = self.client.get(reverse("leaderboard"), {"scope": "weekly"})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["results"][0]["username"], self.user.username)
        self.assertEqual(response.data["results"][0]["weekly_exp"], 25)

    def test_admin_player_detail_exposes_career_score(self):
        Game.objects.create(user=self.user, score=Decimal("850"), is_completed=True)
        Game.objects.create(user=self.user, score=Decimal("920"), is_completed=True)
        admin = User.objects.create_user(
            username="admin-carriere",
            email="admin-carriere@example.com",
            password="MotDePasse-Solide-2026",
            is_staff=True,
        )
        self.client.force_authenticate(user=admin)

        response = self.client.get(
            reverse("admin-player-detail", args=[self.profile.pk])
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(Decimal(str(response.data["total_score"])), Decimal("1770"))

    def test_profile_without_completed_games_has_zero_career_score(self):
        data = OwnProfileSerializer(self.profile).data
        self.assertEqual(Decimal(str(data["total_score"])), Decimal("0.0"))
