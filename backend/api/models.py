from django.db import models
from django.conf import settings
from django.db.models import Max, Q


class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("name",)
        verbose_name_plural = "categories"

    def __str__(self):
        return self.name


class Question(models.Model):
    code = models.SlugField(max_length=80, unique=True)
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="questions",
    )
    text = models.TextField()
    answer = models.CharField(max_length=500)
    options = models.JSONField(default=list, blank=True)
    hint = models.TextField(blank=True)
    explanation = models.TextField(blank=True)
    source = models.CharField(max_length=500, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("category__name", "code")

    def __str__(self):
        return f"{self.code}: {self.text[:80]}"


class Game(models.Model):
    """Partie terminée d'un joueur connecté, conservée dans son historique."""

    # Les parties anonymes restent temporaires et ne créent pas d'enregistrement ici.
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="games",
    )
    score = models.DecimalField(max_digits=7, decimal_places=1, default=0)
    hints_used = models.PositiveSmallIntegerField(default=0)
    played_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-played_at",)

    @property
    def correct_answers(self):
        """Nombre de réponses justes, calculé depuis le détail de la partie."""
        return self.answers.filter(is_correct=True).count()

    @property
    def wrong_answers(self):
        """Nombre de réponses fausses, sans stocker un compteur redondant."""
        return self.answers.filter(is_correct=False).count()

    def __str__(self):
        return f"Partie de {self.user.username} du {self.played_at:%Y-%m-%d}"


class GameAnswer(models.Model):
    """Réponse donnée pendant une partie, avec une copie pour le récapitulatif."""

    game = models.ForeignKey(
        Game,
        on_delete=models.CASCADE,
        related_name="answers",
    )
    question = models.ForeignKey(
        Question,
        on_delete=models.PROTECT,
        related_name="game_answers",
    )
    position = models.PositiveSmallIntegerField()
    submitted_answer = models.CharField(max_length=500, blank=True)
    is_correct = models.BooleanField()
    hint_used = models.BooleanField(default=False)
    # Ces copies conservent le récapitulatif pédagogique si la question est modifiée.
    question_text = models.TextField()
    correct_answer = models.CharField(max_length=500)

    class Meta:
        ordering = ("position",)
        constraints = [
            models.UniqueConstraint(
                fields=("game", "position"),
                name="unique_game_answer_position",
            ),
            models.UniqueConstraint(
                fields=("game", "question"),
                name="unique_question_per_game",
            ),
            models.CheckConstraint(
                condition=Q(position__gte=1),
                name="game_answer_position_starts_at_one",
            ),
        ]

    def __str__(self):
        return f"Réponse {self.position} - partie {self.game_id}"


class Team(models.Model):
    """Équipe de joueurs ; score et membres sont calculés depuis l'historique."""

    team_name = models.CharField(max_length=100)
    slogan = models.CharField(max_length=255, blank=True)
    team_picture = models.ImageField(
        upload_to="team-pictures/",
        blank=True,
        null=True,
    )
    capacity = models.PositiveSmallIntegerField(default=50)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("team_name",)
        constraints = [
            # La limite supérieure de 50 est une règle métier, pas seulement un choix d'interface.
            models.CheckConstraint(
                condition=Q(capacity__gte=1, capacity__lte=50),
                name="team_capacity_between_1_and_50",
            ),
        ]

    @property
    def team_score(self):
        """Retourne la somme des meilleurs scores des membres approuvés."""
        best_scores = (
            self.memberships.filter(status=TeamMembership.Status.APPROVED)
            .values("profile__user_id")
            .annotate(best_score=Max("profile__user__games__score"))
            .values_list("best_score", flat=True)
        )
        # Le score n'est pas stocké en double : il reste cohérent avec l'historique des parties.
        return sum((score or 0 for score in best_scores), 0)

    def __str__(self):
        return self.team_name


class TeamMembership(models.Model):
    """Adhésion ou demande d'adhésion d'un profil à une équipe."""

    class Role(models.TextChoices):
        ADMIN = "admin", "Administrateur"
        MEMBER = "member", "Membre"

    class Status(models.TextChoices):
        PENDING = "pending", "En attente"
        APPROVED = "approved", "Approuvée"
        REJECTED = "rejected", "Refusée"

    team = models.ForeignKey(
        Team,
        on_delete=models.CASCADE,
        related_name="memberships",
    )
    profile = models.ForeignKey(
        "authentication.Profile",
        on_delete=models.CASCADE,
        related_name="team_memberships",
    )
    role = models.CharField(
        max_length=10,
        choices=Role.choices,
        default=Role.MEMBER,
    )
    status = models.CharField(
        max_length=10,
        choices=Status.choices,
        default=Status.PENDING,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("created_at",)
        constraints = [
            # Une seule demande en attente ou adhésion active par joueur à la fois.
            models.UniqueConstraint(
                fields=("profile",),
                condition=Q(status__in=("pending", "approved")),
                name="one_pending_or_approved_team_per_profile",
            ),
        ]

    def __str__(self):
        return f"{self.profile.full_name} - {self.team.team_name}"


class Review(models.Model):
    """Avis public d'un joueur sur le jeu."""

    profile = models.ForeignKey(
        "authentication.Profile",
        on_delete=models.CASCADE,
        related_name="reviews",
    )
    content = models.TextField()
    rating = models.PositiveSmallIntegerField(
        choices=[(value, f"{value}/5") for value in range(1, 6)],
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)
        constraints = [
            # Les choix du formulaire sont aussi protégés au niveau de la base.
            models.CheckConstraint(
                condition=Q(rating__gte=1, rating__lte=5),
                name="review_rating_between_1_and_5",
            ),
        ]

    def __str__(self):
        return f"Avis de {self.profile.full_name} ({self.rating}/5)"
