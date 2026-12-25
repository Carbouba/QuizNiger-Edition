from django.db import models
from django.conf import settings
from django.db.models import Max, Q
from django.contrib.contenttypes.fields import GenericForeignKey
from django.contrib.contenttypes.models import ContentType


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
    class Type(models.TextChoices):
        MULTIPLE_CHOICE = "multiple_choice", "QCM"
        FREE_TEXT = "free_text", "Réponse libre"

    code = models.SlugField(max_length=80, unique=True)
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="questions",
    )
    text = models.TextField()
    question_type = models.CharField(
        max_length=20,
        choices=Type.choices,
        default=Type.MULTIPLE_CHOICE,
    )
    answer = models.CharField(max_length=500)
    options = models.JSONField(default=list, blank=True)
    hint = models.TextField(blank=True)
    explanation = models.TextField(blank=True)
    source = models.CharField(max_length=500, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def clean(self):
        """Vérifie que les options correspondent au mode de réponse choisi."""
        from django.core.exceptions import ValidationError

        if not isinstance(self.options, list):
            raise ValidationError({"options": "Les options doivent être une liste."})
        if self.question_type == self.Type.MULTIPLE_CHOICE:
            if len(self.options) < 2:
                raise ValidationError({"options": "Un QCM doit contenir au moins deux options."})
            normalized_options = {
                str(option).strip().casefold()
                for option in self.options
            }
            if self.answer.strip().casefold() not in normalized_options:
                raise ValidationError({"answer": "La réponse correcte doit figurer parmi les options."})
        if self.question_type == self.Type.FREE_TEXT and self.options:
            raise ValidationError({"options": "Une question à réponse libre ne doit pas avoir d'options."})

    class Meta:
        ordering = ("category__name", "code")

    def __str__(self):
        return f"{self.code}: {self.text[:80]}"


class Game(models.Model):
    """Partie active ou terminée, utilisée comme source de vérité côté serveur."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="games",
    )
    # Nullable solely for legacy rows; game creation always supplies a fresh UUID.
    session_key = models.UUIDField(null=True, unique=True, editable=False)
    score = models.DecimalField(max_digits=7, decimal_places=1, default=0)
    hints_used = models.PositiveSmallIntegerField(default=0)
    experience_earned = models.PositiveSmallIntegerField(default=0)
    is_completed = models.BooleanField(default=False)
    expires_at = models.DateTimeField(null=True, blank=True)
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
        player = self.user.username if self.user_id else "Anonyme"
        return f"Partie de {player} du {self.played_at:%Y-%m-%d}"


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
    # Null signifie que la question fait partie de la session mais n'a pas encore été répondue.
    is_correct = models.BooleanField(null=True, blank=True)
    hint_used = models.BooleanField(default=False)
    # Ces copies conservent le récapitulatif pédagogique si la question est modifiée.
    question_text = models.TextField()
    correct_answer = models.CharField(max_length=500)
    question_type_snapshot = models.CharField(
        max_length=20,
        choices=Question.Type.choices,
        null=True,
        blank=True,
    )
    options_snapshot = models.JSONField(default=list, blank=True)
    disabled_options = models.JSONField(default=list, blank=True)
    hint_snapshot = models.TextField(blank=True)
    explanation_snapshot = models.TextField(blank=True)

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
    slug = models.SlugField(max_length=120, unique=True, blank=True)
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
            .annotate(
                best_score=Max(
                    "profile__user__games__score",
                    filter=Q(profile__user__games__is_completed=True),
                )
            )
            .values_list("best_score", flat=True)
        )
        # Le score n'est pas stocké en double : il reste cohérent avec l'historique des parties.
        return sum((score or 0 for score in best_scores), 0)

    def save(self, *args, **kwargs):
        if not self.slug:
            from django.utils.text import slugify
            base = slugify(self.team_name) or f"team-{self.pk or 'new'}"
            slug = base
            index = 2
            while Team.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base}-{index}"
                index += 1
            self.slug = slug
        super().save(*args, **kwargs)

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


class TeamMessage(models.Model):
    """Message conservé dans l'historique d'une équipe."""

    team = models.ForeignKey(
        Team,
        on_delete=models.CASCADE,
        related_name="messages",
    )
    # SET_NULL préserve l'historique si le compte de l'auteur est supprimé.
    author = models.ForeignKey(
        "authentication.Profile",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="team_messages",
    )
    content = models.TextField(max_length=1000)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at", "-id")
        indexes = [
            models.Index(
                fields=("team", "-created_at"),
                name="team_msg_recent_idx",
            ),
        ]

    def __str__(self):
        author_name = self.author.full_name if self.author_id else "Auteur supprimé"
        return f"Message de {author_name} dans {self.team.team_name}"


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


class Notification(models.Model):
    """Notification persistée pour un joueur, éventuellement liée à un objet métier."""

    class Type(models.TextChoices):
        FRIEND_REQUEST = "friend_request", "Demande d'ami"
        TEAM_JOIN_REQUEST = "team_join_request", "Demande d'adhésion à une équipe"
        TEAM_MEMBERSHIP = "team_membership", "Mise à jour d'adhésion à une équipe"
        TEAM_MESSAGE = "team_message", "Nouveau message dans une équipe"

    # L'émetteur peut disparaître sans effacer la notification reçue.
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="sent_notifications",
    )
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
    )
    notification_type = models.CharField(max_length=32, choices=Type.choices)
    content = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    # Le lien générique permet d'associer une demande d'ami ou une adhésion,
    # sans dépendre d'un modèle précis. Cette relation n'est pas une FK SQL directe.
    content_type = models.ForeignKey(
        ContentType,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )
    object_id = models.PositiveBigIntegerField(null=True, blank=True)
    related_object = GenericForeignKey("content_type", "object_id")

    class Meta:
        ordering = ("-created_at",)
        constraints = [
            # Les deux champs sont absents ensemble, ou présents ensemble.
            models.CheckConstraint(
                condition=(
                    Q(content_type__isnull=True, object_id__isnull=True)
                    | Q(content_type__isnull=False, object_id__isnull=False)
                ),
                name="notification_object_reference_complete",
            ),
        ]

    def __str__(self):
        return f"Notification pour {self.recipient.username}: {self.get_notification_type_display()}"


class Friendship(models.Model):
    """Demande d'amitié et relation entre deux profils, conservées sur une seule ligne."""

    class Status(models.TextChoices):
        PENDING = "pending", "En attente"
        ACCEPTED = "accepted", "Acceptée"
        REJECTED = "rejected", "Refusée"

    profile_one = models.ForeignKey(
        "authentication.Profile",
        on_delete=models.CASCADE,
        related_name="friendships_as_one",
    )
    profile_two = models.ForeignKey(
        "authentication.Profile",
        on_delete=models.CASCADE,
        related_name="friendships_as_two",
    )
    requested_by = models.ForeignKey(
        "authentication.Profile",
        on_delete=models.CASCADE,
        related_name="friendship_requests_sent",
    )
    status = models.CharField(
        max_length=10,
        choices=Status.choices,
        default=Status.PENDING,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-created_at",)
        constraints = [
            # L'ordre canonique profile_one < profile_two évite deux lignes A-B et B-A.
            models.CheckConstraint(
                condition=Q(profile_one__lt=models.F("profile_two")),
                name="friendship_profiles_in_canonical_order",
            ),
            models.UniqueConstraint(
                fields=("profile_one", "profile_two"),
                name="unique_friendship_pair",
            ),
            models.CheckConstraint(
                condition=(
                    Q(requested_by=models.F("profile_one"))
                    | Q(requested_by=models.F("profile_two"))
                ),
                name="friendship_requester_is_participant",
            ),
        ]

    def save(self, *args, **kwargs):
        """Range les profils par identifiant pour garder une paire unique et stable."""
        if self.profile_one_id and self.profile_two_id:
            if self.profile_one_id > self.profile_two_id:
                self.profile_one_id, self.profile_two_id = (
                    self.profile_two_id,
                    self.profile_one_id,
                )
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.profile_one.full_name} - {self.profile_two.full_name} ({self.status})"
