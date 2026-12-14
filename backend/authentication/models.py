from django.db import models
from django.contrib.auth.models import AbstractUser
from django.conf import settings


AVATAR_CHOICES = (
    ("issoufou", "Issoufou"),
    ("hadiza", "Hadiza"),
    ("amastan", "Amastan"),
    ("aissata", "Aïssata"),
    ("oumarou", "Oumarou"),
    ("tissalat", "Tissalat"),
    ("fati", "Fati"),
    ("boubacar", "Boubacar"),
    ("khadija", "Khadija"),
    ("ali", "Ali"),
)


class User(AbstractUser):
    username = models.CharField(max_length=255, unique=True)
    email = models.EmailField(max_length=255, unique=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]

    def __str__(self):
        return self.username


class Profile(models.Model):
    # Le profil reste séparé du compte pour isoler les données du joueur.
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="profile",
    )
    full_name = models.CharField(max_length=255)
    avatar = models.CharField(max_length=80, choices=AVATAR_CHOICES, blank=True)
    profile_picture = models.ImageField(
        upload_to="profile-pictures/",
        blank=True,
        null=True,
    )
    level = models.PositiveIntegerField(default=1)
    current_exp = models.PositiveIntegerField(default=0)
    total_exp = models.PositiveIntegerField(default=0)
    country = models.CharField(max_length=255, blank=True)
    bio = models.TextField(blank=True)
    email_verified = models.BooleanField(default=False)
    verification_resend_count = models.PositiveIntegerField(default=0)

    class Meta:
        constraints = [
            # Un joueur peut choisir un avatar ou une photo, mais pas les deux.
            models.CheckConstraint(
                condition=models.Q(avatar="") | models.Q(profile_picture__isnull=True),
                name="profile_avatar_or_picture_not_both",
            ),
        ]

    @property
    def target_exp(self):
        """Seuil d'EXP requis pour le niveau actuel : 100 au niveau 1, puis +150."""
        return 100 + 150 * (self.level - 1)

    def __str__(self):
        return self.full_name