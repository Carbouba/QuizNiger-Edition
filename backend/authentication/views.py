from django.contrib.auth import get_user_model
from django.core import signing
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.generics import CreateAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from .serializers import EmailVerificationSerializer, RegistrationSerializer


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Le nom complet est lu depuis le profil associé au compte.
        profile = getattr(request.user, "profile", None)
        return Response({
            "username": request.user.username,
            "full_name": profile.full_name if profile else None,
            "email": request.user.email,
            "email_verified": profile.email_verified if profile else False,
            "member_since": request.user.date_joined if profile else None,
        })

class RegistrationView(CreateAPIView):
    # Accepter les requetes sans compte connecté
    permission_classes = [AllowAny]

    serializer_class = RegistrationSerializer


class EmailVerificationView(APIView):
    """Vérifie une adresse avec le jeton signé reçu par e-mail."""

    permission_classes = [AllowAny]

    def _verify(self, data):
        serializer = EmailVerificationSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        user = get_object_or_404(
            get_user_model(),
            email__iexact=serializer.validated_data["email"],
        )
        try:
            user_id = signing.loads(
                serializer.validated_data["token"],
                salt="authentication.email-verification",
                max_age=60 * 60 * 24,
            )
        except signing.BadSignature:
            return Response(
                {"token": "Ce lien est invalide ou a expiré."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if str(user_id) != str(user.pk):
            return Response(
                {"token": "Ce lien ne correspond pas à cette adresse."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        profile = user.profile
        if not profile.email_verified:
            profile.email_verified = True
            profile.save(update_fields=("email_verified",))
        return Response({"email_verified": True}, status=status.HTTP_200_OK)

    def get(self, request):
        """Le lien envoyé par e-mail peut vérifier le compte en un clic."""
        return self._verify(request.query_params)

    def post(self, request):
        """Autorise également le frontend à vérifier le compte depuis son écran."""
        return self._verify(request.data)