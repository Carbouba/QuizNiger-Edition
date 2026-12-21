from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from authentication.models import Profile
from django.contrib.auth import get_user_model

class RegistrationApiTests(APITestCase):

    def test_registration_endpoint_rejects_get(self):
        # reverse retrouve l'adresse associé au nom "register" dans le fichier urls.py
        url = reverse('register')

        # Le client de test simule une requête GET à l'URL de l'endpoint d'inscription
        response = self.client.get(url)

        # Une vue qui accepte uniquement les requêtes POST devrait renvoyer un code de statut 405 (Method Not Allowed) pour une requête GET
        self.assertEqual(response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)


    def test_registration_endpoint_creates_user_and_profile(self):
        data = {
            "username": "boubacar-sani",
            "email": "boubacar@example.com",
            "password": "Quiz@2004",
            "full_name": "Carbouba",
            "country": "Niger"
        }

        # Utilise la fonction reverse pour obtenir l'URL de l'endpoint d'inscription en utilisant le nom de l'URL défini dans urls.py
        url = reverse('register')

        # Envoie une requête POST à l'endpoint d'inscription avec les données d'inscription
        response = self.client.post(url, data, format='json') 

        # Vérifie que la réponse a un code de statut 201 (Created)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        # Vérifie que l'utilisateur a été créé dans la base de données
        user = get_user_model().objects.get(username=data['username'])

        self.assertIsNotNone(user) # Vérifie que l'utilisateur n'est pas None, ce qui signifie qu'il a été créé avec succès.

        # Vérifie que le profil a été créé dans la base de données
        profile = Profile.objects.get(user=user)
        # Vérifie que le nom complet est correctement stocké
        self.assertEqual(profile.full_name, data["full_name"])
        self.assertEqual(profile.country, data["country"])


        # Vérifie que le mot de passe est correctement haché et stocké
        self.assertTrue(user.check_password(data["password"]))
        

    def test_registration_rejects_invalid_email(self):
        data = {
            "username": "Boubacar Sani",
            "email": "invalid-email",  # Invalid email format
            "password": "Quiz@2004",
            "full_name": "Carbouba"
        }

        # 
        url = reverse('register')
        # 
        response = self.client.post(url, data, format='json')

        # Vérifie que la réponse a un code de statut 400 (Bad Request) pour une adresse e-mail invalide
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        
        self.assertIn("email", response.data)

        # Verification qu'aucun n'a été créer
        self.assertEqual(get_user_model().objects.count(), 0)

        