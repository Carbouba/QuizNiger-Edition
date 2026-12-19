from django.contrib.auth import get_user_model
from django.db.models import Q
from rest_framework import status
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView


class AdminRolesView(APIView):
    permission_classes = (IsAdminUser,)

    def get(self, request):
        if not request.user.is_superuser:
            return Response({"detail": "Seul un superadministrateur peut consulter les rôles."}, status=status.HTTP_403_FORBIDDEN)
        User = get_user_model()
        queryset = User.objects.filter(Q(is_staff=True) | Q(is_superuser=True)).order_by("username")
        return Response([{
            "id": user.pk,
            "username": user.username,
            "email": user.email,
            "is_staff": user.is_staff,
            "is_superuser": user.is_superuser,
            "is_active": user.is_active,
        } for user in queryset])

    def patch(self, request, pk):
        if not request.user.is_superuser:
            return Response({"detail": "Seul un superadministrateur peut modifier les rôles."}, status=status.HTTP_403_FORBIDDEN)
        if set(request.data) != {"is_staff"} or not isinstance(request.data.get("is_staff"), bool):
            return Response({"is_staff": "Fournissez uniquement une valeur booléenne."}, status=status.HTTP_400_BAD_REQUEST)
        User = get_user_model()
        try:
            target = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({"detail": "Utilisateur introuvable."}, status=status.HTTP_404_NOT_FOUND)
        if target.pk == request.user.pk:
            return Response({"detail": "Vous ne pouvez pas modifier votre propre rôle."}, status=status.HTTP_400_BAD_REQUEST)
        if target.is_superuser:
            return Response({"detail": "Le statut superadministrateur ne peut pas être modifié ici."}, status=status.HTTP_403_FORBIDDEN)
        target.is_staff = request.data["is_staff"]
        target.save(update_fields=("is_staff",))
        return Response({
            "id": target.pk, "username": target.username, "email": target.email,
            "is_staff": target.is_staff, "is_superuser": target.is_superuser,
            "is_active": target.is_active,
        })
