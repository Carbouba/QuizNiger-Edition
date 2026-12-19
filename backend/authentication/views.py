from urllib.parse import urlencode
from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.models import AbstractUser
from django.core import signing
from django.db.models import Model
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.generics import CreateAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated

from .email_service import send_verification_email
from .models import Profile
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
            "is_staff": request.user.is_staff,
            "is_superuser": request.user.is_superuser,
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


class ResendVerificationView(APIView):
    permission_classes = [IsAuthenticated]

    # recuperation de l'utilisateur
    def post(self, request):
        user = request.user
        profile = user.profile

        # Si l'email est deja verifié
        if profile.email_verified:
            return Response({"detail": "Ce compte est déjâ vérifié"}, status=status.HTTP_400_BAD_REQUEST)

        # Incrementation du compteur
        profile.verification_resend_count += 1

        # Si la limite est depassé
        if profile.verification_resend_count > 3:
            user.is_active = False
            user.save(update_fields=("is_active",))
            profile.save(update_fields=("verification_resend_count",))

            return Response(
                {"detail": "Trop de tentatives infructueuses. Votre compte a été bloqué pour e-mail invalide."},
                status=status.HTTP_403_FORBIDDEN
            )

        profile.save(update_fields=("verification_resend_count",))

        # Génération du nouveau jeton et envoi de l'e-mail
        token = signing.dumps(user.pk, salt="authentication.email-verification")
        query = urlencode({"email": user.email, "token": token})

        verification_url = f"{settings.FRONTEND_URL}/verify-email?{query}"

        send_verification_email(
            recipient_email=user.email,
            recipient_name=profile.full_name,
            verification_url=verification_url
        )

        print('Nouveau email envoyé, voici le lien :', verification_url)

        return Response(
            {"detail": "Un nouvel e-mail de vérification a été envoyé."},
            status=status.HTTP_200_OK
        )
