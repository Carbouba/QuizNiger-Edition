from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from .game_services import GAME_QUESTION_COUNT, MAX_HINTS_PER_GAME


class AdminGameSettingsView(APIView):
    """Expose les règles actuellement appliquées par le moteur de jeu."""

    permission_classes = (IsAdminUser,)

    def get(self, request):
        return Response({
            "editable": False,
            "notice": "Ces règles sont actuellement définies dans le moteur serveur. Leur modification depuis l'interface sera activée après ajout d'un versionnement des paramètres par partie.",
            "game": {
                "question_count": GAME_QUESTION_COUNT,
                "max_hints": MAX_HINTS_PER_GAME,
            },
            "score": {
                "correct_answer": 80,
                "wrong_answer": -20,
                "hint": -30,
                "end_game_bonus": 200,
                "end_game_min_correct": 7,
                "end_game_requires_no_hint": True,
            },
            "experience": {
                "participation": 5,
                "streak": 5,
                "streak_min_consecutive": 3,
                "end_game_bonus": 35,
                "end_game_min_correct": 7,
                "end_game_requires_no_hint": True,
            },
            "levels": {
                "first_level_target": 100,
                "target_increment_per_level": 150,
                "formula": "100 + 150 × (niveau - 1)",
            },
        })
