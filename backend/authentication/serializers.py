from rest_framework import serializers
from authentication.models import User, Profile
from django.db import transaction


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email"]

class RegistrationSerializer(serializers.Serializer):
    username = serializers.CharField(required=True)
    email = serializers.EmailField(required=True)
    full_name = serializers.CharField(required=True, write_only=True)
    password = serializers.CharField(write_only=True)

    def create(self, validated_data):
        # full_name appartient à Profile, donc on le sépare des champs de User.
        full_name = validated_data.pop("full_name") # pop() supprime et retourne la valeur associée à la clé "full_name" dans le dictionnaire validated_data. Cela permet de séparer les données spécifiques à l'utilisateur (User) de celles spécifiques au profil (Profile).
        # Le gestionnaire Django appelle set_password() avant d'enregistrer le compte.
        # transaction() permet de traiter les deux operations en un
        # soit tout reussi, ou tout est annulé
        with transaction.atomic():
            user = User.objects.create_user(**validated_data)
            Profile.objects.create(user=user, full_name=full_name)
        return user

   

        



    


