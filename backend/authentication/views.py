from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.generics import CreateAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from .serializers import RegistrationSerializer


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Le nom complet est lu depuis le profil associé au compte.
        profile = getattr(request.user, "profile", None)
        return Response({
            "username": request.user.username,
            "full_name": profile.full_name if profile else None,
        })

class RegistrationView(CreateAPIView):
    # Accepter les requetes sans compte connecté
    permission_classes = [AllowAny]

    serializer_class = RegistrationSerializer