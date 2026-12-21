from rest_framework import serializers
from authentication.models import User, Profile
from django.db import transaction
from django.contrib.auth.password_validation import validate_password
from django.core import signing
from django.conf import settings
from urllib.parse import urlencode
from .email_service import send_verification_email


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email"]


class RegistrationSerializer(serializers.Serializer):
    username = serializers.CharField(required=True)
    email = serializers.EmailField(required=True)
    full_name = serializers.CharField(required=True, write_only=True)
    password = serializers.CharField(write_only=True)
    country = serializers.CharField(required=True, write_only=True, allow_blank=False)

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value.strip()).exists():
            raise serializers.ValidationError("Ce nom d'utilisateur est déjà utilisé.")
        return value.strip()

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value.strip()).exists():
            raise serializers.ValidationError("Cette adresse e-mail est déjà utilisée.")
        return value.strip().lower()

    def validate_country(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Veuillez choisir votre pays.")
        return value

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        """Crée le compte et le profil, puis envoie un lien de validation d'adresse."""
        full_name = validated_data.pop("full_name")
        country = validated_data.pop("country")

        with transaction.atomic():
            user = User.objects.create_user(**validated_data)
            profile = Profile.objects.create(
                user=user,
                full_name=full_name,
                country=country,
                email_verified=False,
            )
            token = signing.dumps(user.pk, salt="authentication.email-verification")
            query = urlencode({"email": user.email, "token": token})
            verification_url = f"{settings.FRONTEND_URL}/verify-email?{query}"

        send_verification_email(
            recipient_email=user.email,
            recipient_name=full_name,
            verification_url=verification_url
        )
        profile.verification_resend_count += 1
        profile.save(update_fields=("verification_resend_count",))
        return user


class EmailVerificationSerializer(serializers.Serializer):
    """Valide le jeton signé envoyé à l'adresse e-mail lors de l'inscription."""

    email = serializers.EmailField()
    token = serializers.CharField()
