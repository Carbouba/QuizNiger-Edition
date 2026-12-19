from django.db.models import Q, Sum
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from authentication.models import Profile
from .models import Game


class AdminProgressView(APIView):
    permission_classes = (IsAdminUser,)

    def get(self, request):
        queryset = Profile.objects.select_related("user").order_by("-total_exp", "user__username")
        search = request.query_params.get("search", "").strip()
        if search:
            queryset = queryset.filter(
                Q(full_name__icontains=search)
                | Q(user__username__icontains=search)
                | Q(user__email__icontains=search)
            )
        paginator = PageNumberPagination()
        paginator.page_size = 25
        paginator.page_size_query_param = "page_size"
        paginator.max_page_size = 100
        page = paginator.paginate_queryset(queryset, request, view=self)
        results = []
        for profile in page:
            results.append({
                "id": profile.pk,
                "username": profile.user.username,
                "full_name": profile.full_name,
                "level": profile.level,
                "current_exp": profile.current_exp,
                "target_exp": profile.target_exp,
                "total_exp": profile.total_exp,
                "progress_percent": min(100, round(profile.current_exp * 100 / profile.target_exp)) if profile.target_exp else 0,
                "completed_games": profile.user.games.filter(is_completed=True).count(),
            })
        return paginator.get_paginated_response({
            "results": results,
            "totals": {
                "players": Profile.objects.count(),
                "total_exp": Profile.objects.aggregate(total=Sum("total_exp"))["total"] or 0,
                "completed_games": Game.objects.filter(is_completed=True).count(),
            },
        })
