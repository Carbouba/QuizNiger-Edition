from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from .game_services import (
    EXPERIENCE_END_GAME_BONUS,
    EXPERIENCE_PARTICIPATION,
    EXPERIENCE_STREAK_BONUS,
    EXPERIENCE_STREAK_MIN_CONSECUTIVE,
    END_GAME_MIN_CORRECT,
    GAME_QUESTION_COUNT,
    MAX_HINTS_PER_GAME,
    SCORE_CORRECT_ANSWER,
    SCORE_END_GAME_BONUS,
    SCORE_HINT_PENALTY,
    SCORE_STREAK_BONUS,
    SCORE_STREAK_MIN_CONSECUTIVE,
    SCORE_WRONG_ANSWER,
)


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
                "correct_answer": int(SCORE_CORRECT_ANSWER),
                "wrong_answer": int(SCORE_WRONG_ANSWER),
                "hint": int(SCORE_HINT_PENALTY),
                "end_game_bonus": int(SCORE_END_GAME_BONUS),
                "streak_bonus": int(SCORE_STREAK_BONUS),
                "streak_min_consecutive": SCORE_STREAK_MIN_CONSECUTIVE,
                "end_game_min_correct": END_GAME_MIN_CORRECT,
                "end_game_requires_no_hint": True,
            },
            "experience": {
                "participation": EXPERIENCE_PARTICIPATION,
                "streak": EXPERIENCE_STREAK_BONUS,
                "streak_min_consecutive": EXPERIENCE_STREAK_MIN_CONSECUTIVE,
                "end_game_bonus": EXPERIENCE_END_GAME_BONUS,
                "end_game_min_correct": END_GAME_MIN_CORRECT,
                "end_game_requires_no_hint": True,
            },
            "levels": {
                "first_level_target": 100,
                "target_increment_per_level": 150,
                "formula": "100 + 150 × (niveau - 1)",
            },
        })
