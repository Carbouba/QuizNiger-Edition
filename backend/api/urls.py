from rest_framework.routers import DefaultRouter
from django.urls import path, include

from authentication.views import CurrentUserView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from authentication.views import RegistrationView

router = DefaultRouter()
# router.register(r'users', UserViewSet)

urlpatterns = [
    path('me/', CurrentUserView.as_view()),
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('register/', RegistrationView.as_view(), name='register'),
]