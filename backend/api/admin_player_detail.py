from django.db.models import Count, Max, Q, Sum
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from authentication.models import Profile


class AdminPlayerDetailView(APIView):
    """Consultation et modification contrôlée d'un joueur par le staff."""

    permission_classes = (IsAdminUser,)

    def get_profile(self, pk):
        return get_object_or_404(
            Profile.objects.select_related("user").annotate(
                games_count=Count("user__games", distinct=True),
                completed_games_count=Count(
                    "user__games",
                    filter=Q(user__games__is_completed=True),
                    distinct=True,
                ),
                best_score=Max(
                    "user__games__score",
                    filter=Q(user__games__is_completed=True),
                ),
                total_score=Sum(
                    "user__games__score",
                    filter=Q(user__games__is_completed=True),
                ),
            ),
            pk=pk,
        )

    def get(self, request, pk):
        profile = self.get_profile(pk)
        user = profile.user
        return Response({
            "id": profile.pk,
            "username": user.username,
            "email": user.email,
            "full_name": profile.full_name,
            "country": profile.country,
            "bio": profile.bio,
            "avatar": profile.avatar,
            "profile_picture": profile.profile_picture.url if profile.profile_picture else None,
            "level": profile.level,
            "current_exp": profile.current_exp,
            "total_exp": profile.total_exp,
            "email_verified": profile.email_verified,
            "is_active": user.is_active,
            "is_staff": user.is_staff,
            "date_joined": user.date_joined,
            "last_login": user.last_login,
            "games_count": profile.games_count,
            "completed_games_count": profile.completed_games_count,
            "best_score": profile.best_score or 0,
            "total_score": profile.total_score or 0,
        })

    def patch(self, request, pk):
        profile = self.get_profile(pk)
        user = profile.user

        if user.is_staff:
            return Response(
                {"detail": "La modification des comptes du staff est interdite depuis ce module."},
                status=status.HTTP_403_FORBIDDEN,
            )

        allowed_fields = {"full_name", "country", "bio"}
        unknown_fields = set(request.data.keys()) - allowed_fields - {"is_active"}
        if unknown_fields:
            return Response(
                {"detail": "Champs non modifiables : " + ", ".join(sorted(unknown_fields))},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if "is_active" in request.data:
            if not request.user.is_superuser:
                return Response(
                    {"detail": "Seul un superadministrateur peut suspendre ou réactiver un compte."},
                    status=status.HTTP_403_FORBIDDEN,
                )
            if user.pk == request.user.pk:
                return Response(
                    {"detail": "Vous ne pouvez pas modifier votre propre état de compte ici."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            value = request.data["is_active"]
            if not isinstance(value, bool):
                return Response(
                    {"is_active": "Cette valeur doit être un booléen."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            user.is_active = value
            user.save(update_fields=["is_active"])

        changed_fields = []
        for field in allowed_fields:
            if field in request.data:
                value = request.data[field]
                if not isinstance(value, str):
                    return Response(
                        {field: "Cette valeur doit être du texte."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                setattr(profile, field, value.strip())
                changed_fields.append(field)

        if changed_fields:
            profile.save(update_fields=changed_fields)

        return self.get(request, pk)
