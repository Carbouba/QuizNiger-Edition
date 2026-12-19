from django.db.models import Q
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from authentication.models import Profile


class AdminPlayerPagination(PageNumberPagination):
    page_size = 25
    page_size_query_param = "page_size"
    max_page_size = 100


class AdminPlayersView(APIView):
    """Liste paginée des joueurs, réservée aux membres du staff."""

    permission_classes = (IsAdminUser,)

    def get(self, request):
        queryset = Profile.objects.select_related("user").order_by("-user__date_joined")
        search = request.query_params.get("search", "").strip()
        if search:
            queryset = queryset.filter(
                Q(full_name__icontains=search)
                | Q(user__username__icontains=search)
                | Q(user__email__icontains=search)
            )

        verified = request.query_params.get("verified")
        if verified in ("true", "false"):
            queryset = queryset.filter(email_verified=(verified == "true"))

        active = request.query_params.get("active")
        if active in ("true", "false"):
            queryset = queryset.filter(user__is_active=(active == "true"))

        paginator = AdminPlayerPagination()
        page = paginator.paginate_queryset(queryset, request, view=self)
        results = [
            {
                "id": profile.pk,
                "username": profile.user.username,
                "email": profile.user.email,
                "full_name": profile.full_name,
                "level": profile.level,
                "current_exp": profile.current_exp,
                "total_exp": profile.total_exp,
                "country": profile.country,
                "email_verified": profile.email_verified,
                "is_active": profile.user.is_active,
                "date_joined": profile.user.date_joined,
            }
            for profile in page
        ]
        return paginator.get_paginated_response(results)
