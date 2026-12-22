from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from django.http import JsonResponse

from .game_services import (
    abandon_game,
    get_game_for_request,
    request_game_hint,
    start_game,
    submit_game_answer,
)
from .serializers import (
    GameAbandonSerializer,
    GameActionSerializer,
    GameAnswerSerializer,
)


def accueil(request):
    return JsonResponse({"status": "ok", "message": "QuizNiger Backend is running"})

class GameStartView(APIView):
    """Démarre une partie et renvoie la première question sans sa réponse."""

    permission_classes = (AllowAny,)

    def post(self, request):
        user = request.user if request.user.is_authenticated else None
        return Response(start_game(user), status=201)


class GameHintView(APIView):
    """Révèle l'indice de la question courante et applique sa pénalité une seule fois."""

    permission_classes = (AllowAny,)

    def post(self, request):
        serializer = GameActionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        game = get_game_for_request(
            serializer.validated_data["game_id"],
            request.user,
        )
        return Response(
            request_game_hint(game, serializer.validated_data["question_code"])
        )


class GameAnswerView(APIView):
    """Vérifie une réponse autorisée, la verrouille et renvoie la correction."""

    permission_classes = (AllowAny,)

    def post(self, request):
        serializer = GameAnswerSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        game = get_game_for_request(
            serializer.validated_data["game_id"],
            request.user,
        )
        result = submit_game_answer(
            game,
            serializer.validated_data["question_code"],
            serializer.validated_data["answer"],
        )
        return Response(result)


class GameAbandonView(APIView):
    """Supprime une partie abandonnée sans attribuer de score ni d'EXP."""

    permission_classes = (AllowAny,)

    def post(self, request):
        serializer = GameAbandonSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        game = get_game_for_request(
            serializer.validated_data["game_id"],
            request.user,
        )
        return Response(
            abandon_game(game),
            status=200,
        )
