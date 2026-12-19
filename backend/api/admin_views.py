from django.contrib.auth import get_user_model
from django.db.models import Sum
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from authentication.models import Profile
from .models import Category, Game, Question, Review, Team


class AdminDashboardView(APIView):
    """Statistiques synthétiques réservées aux membres du staff."""

    permission_classes = (IsAdminUser,)

    def get(self, request):
        User = get_user_model()
        recent_games = (
            Game.objects.select_related("user")
            .order_by("-played_at")[:8]
        )
        top_players = (
            Profile.objects.select_related("user")
            .order_by("-total_exp")[:5]
        )

        return Response({
            "counts": {
                "players": Profile.objects.count(),
                "users": User.objects.count(),
                "questions": Question.objects.count(),
                "active_questions": Question.objects.filter(is_active=True).count(),
                "categories": Category.objects.count(),
                "games": Game.objects.count(),
                "completed_games": Game.objects.filter(is_completed=True).count(),
                "teams": Team.objects.count(),
                "reviews": Review.objects.count(),
            },
            "total_experience": Profile.objects.aggregate(
                total=Sum("total_exp")
            )["total"] or 0,
            "recent_games": [
                {
                    "id": game.pk,
                    "player": game.user.username if game.user_id else "Anonyme",
                    "score": float(game.score),
                    "experience_earned": game.experience_earned,
                    "is_completed": game.is_completed,
                    "played_at": game.played_at,
                }
                for game in recent_games
            ],
            "top_players": [
                {
                    "username": profile.user.username,
                    "full_name": profile.full_name,
                    "level": profile.level,
                    "total_exp": profile.total_exp,
                }
                for profile in top_players
            ],
        })
