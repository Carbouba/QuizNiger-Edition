from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Game


class AdminGamesView(APIView):
    permission_classes = (IsAdminUser,)

    def get(self, request):
        games = Game.objects.select_related("user", "user__profile").annotate(
            correct_count=Count("answers", filter=Q(answers__is_correct=True), distinct=True),
            wrong_count=Count("answers", filter=Q(answers__is_correct=False), distinct=True),
            unanswered_count=Count("answers", filter=Q(answers__is_correct__isnull=True), distinct=True),
        )
        status_filter = request.query_params.get("status")
        if status_filter == "completed":
            games = games.filter(is_completed=True)
        elif status_filter == "active":
            games = games.filter(is_completed=False)
        search = request.query_params.get("search", "").strip()
        if search:
            games = games.filter(
                Q(user__username__icontains=search) |
                Q(user__email__icontains=search) |
                Q(user__profile__full_name__icontains=search) |
                Q(session_key__icontains=search)
            )
        try:
            page = max(1, int(request.query_params.get("page", 1)))
            page_size = min(50, max(1, int(request.query_params.get("page_size", 20))))
        except (TypeError, ValueError):
            return Response({"detail": "Pagination invalide."}, status=400)
        total = games.count()
        start = (page - 1) * page_size
        results = []
        for game in games.order_by("-played_at")[start:start + page_size]:
            profile = getattr(game.user, "profile", None) if game.user_id else None
            results.append({
                "id": game.pk,
                "player": profile.full_name if profile and profile.full_name else (game.user.username if game.user_id else "Anonyme"),
                "username": game.user.username if game.user_id else None,
                "score": str(game.score),
                "experience_earned": game.experience_earned,
                "hints_used": game.hints_used,
                "is_completed": game.is_completed,
                "correct_answers": game.correct_count,
                "wrong_answers": game.wrong_count,
                "unanswered": game.unanswered_count,
                "played_at": game.played_at,
            })
        return Response({
            "count": total, "page": page, "page_size": page_size,
            "total_pages": (total + page_size - 1) // page_size,
            "results": results,
        })


class AdminGameDetailView(APIView):
    permission_classes = (IsAdminUser,)

    def get(self, request, pk):
        game = get_object_or_404(
            Game.objects.select_related("user", "user__profile").prefetch_related("answers"),
            pk=pk,
        )
        profile = getattr(game.user, "profile", None) if game.user_id else None
        answers = []
        for item in game.answers.all():
            answers.append({
                "position": item.position,
                "question": item.question_text,
                "question_type": item.question_type_snapshot,
                "submitted_answer": item.submitted_answer,
                "correct_answer": item.correct_answer,
                "is_correct": item.is_correct,
                "hint_used": item.hint_used,
                "options": item.options_snapshot,
                "hint": item.hint_snapshot,
                "explanation": item.explanation_snapshot,
            })
        return Response({
            "id": game.pk,
            "player": profile.full_name if profile and profile.full_name else (game.user.username if game.user_id else "Anonyme"),
            "username": game.user.username if game.user_id else None,
            "score": str(game.score),
            "experience_earned": game.experience_earned,
            "hints_used": game.hints_used,
            "is_completed": game.is_completed,
            "played_at": game.played_at,
            "expires_at": game.expires_at,
            "correct_answers": sum(1 for answer in answers if answer["is_correct"] is True),
            "wrong_answers": sum(1 for answer in answers if answer["is_correct"] is False),
            "unanswered": sum(1 for answer in answers if answer["is_correct"] is None),
            "answers": answers,
        })
