from django.db.models import Count, Max, Q, Sum, Value, DecimalField
from rest_framework import serializers

from django.db.models.functions import Coalesce
from decimal import Decimal

from authentication.models import Profile
from .models import (
    Friendship,
    Game,
    GameAnswer,
    Notification,
    Review,
    Team,
    TeamMembership,
    TeamMessage,
)


class PublicProfileSerializer(serializers.ModelSerializer):
    """Expose uniquement les informations de profil prévues pour les écrans publics."""

    username = serializers.CharField(source="user.username", read_only=True)
    target_exp = serializers.IntegerField(read_only=True)
    best_score = serializers.SerializerMethodField()
    total_score = serializers.SerializerMethodField()
    total_play = serializers.SerializerMethodField()
    completed_without_hint = serializers.SerializerMethodField()
    first_try_win = serializers.SerializerMethodField()
    weekly_exp = serializers.IntegerField(read_only=True)
    team = serializers.SerializerMethodField()

    class Meta:
        model = Profile
        fields = (
            "id",
            "username",
            "full_name",
            "avatar",
            "profile_picture",
            "level",
            "target_exp",
            "country",
            "bio",
            "best_score",
            "total_score",
            "total_play",
            "completed_without_hint",
            "first_try_win",
            "current_exp",
            "total_exp",
            "weekly_exp",
            "team",
        )

    def get_team(self, profile):
        membership = profile.team_memberships.filter(
            status=TeamMembership.Status.APPROVED
        ).select_related("team").first()
        if not membership:
            return None
        picture = None
        if membership.team.team_picture:
            try:
                picture = membership.team.team_picture.url
            except ValueError:
                picture = None
        request = self.context.get("request")
        if picture and request and not picture.startswith(("http://", "https://")):
            picture = request.build_absolute_uri(picture)
        return {
            "id": membership.team_id,
            "slug": membership.team.slug,
            "team_name": membership.team.team_name,
            "team_picture": picture,
        }

    def get_best_score(self, profile):
        if hasattr(profile, "best_score"):
            return profile.best_score or 0
        return profile.user.games.filter(is_completed=True).aggregate(
            best_score=Max("score")
        )["best_score"] or 0

    def get_total_score(self, profile):
        if hasattr(profile, "total_score"):
            return profile.total_score or Decimal("0.0")
        return profile.user.games.filter(is_completed=True).aggregate(
            total_score=Sum("score")
        )["total_score"] or Decimal("0.0")

    def get_total_play(self, profile):
        if hasattr(profile, "total_play_count"):
            return profile.total_play_count
        return profile.user.games.filter(is_completed=True).count()

    def get_completed_without_hint(self, profile):
        if hasattr(profile, "completed_without_hint_count"):
            return profile.completed_without_hint_count
        return profile.user.games.filter(
            is_completed=True,
            hints_used=0,
        ).count()

    def get_first_try_win(self, profile):
        return profile.user.games.filter(
            is_completed=True,
            hints_used=0,
        ).annotate(
            answer_count=Count("answers"),
            wrong_count=Count("answers", filter=Q(answers__is_correct=False)),
        ).filter(
            answer_count=10,
            wrong_count=0,
        ).count()


class OwnProfileSerializer(serializers.ModelSerializer):
    """Permet au joueur de modifier uniquement ses informations de profil."""

    username = serializers.CharField(source="user.username", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)
    target_exp = serializers.IntegerField(read_only=True)
    email_verified = serializers.BooleanField(read_only=True)
    best_score = serializers.SerializerMethodField()
    total_score = serializers.SerializerMethodField()
    total_play = serializers.SerializerMethodField()
    completed_without_hint = serializers.SerializerMethodField()
    first_try_win = serializers.SerializerMethodField()
    is_active = serializers.BooleanField(source="user.is_active", read_only=True)
    team = serializers.SerializerMethodField()

    class Meta:
        model = Profile
        fields = (
            "username",
            "email",
            "full_name",
            "avatar",
            "profile_picture",
            "level",
            "current_exp",
            "target_exp",
            "total_exp",
            "country",
            "bio",
            "email_verified",
            "best_score",
            "total_score",
            "total_play",
            "completed_without_hint",
            "first_try_win",
            "is_active",
            "team",
        )
        read_only_fields = ("level", "current_exp", "email_verified")

    def get_team(self, profile):
        membership = profile.team_memberships.filter(
            status=TeamMembership.Status.APPROVED
        ).select_related("team").first()
        if not membership:
            return None
        picture = None
        if membership.team.team_picture:
            try:
                picture = membership.team.team_picture.url
            except ValueError:
                picture = None
        request = self.context.get("request")
        if picture and request and not picture.startswith(("http://", "https://")):
            picture = request.build_absolute_uri(picture)
        return {
            "id": membership.team_id,
            "slug": membership.team.slug,
            "team_name": membership.team.team_name,
            "team_picture": picture,
        }

    def update(self, instance, validated_data):
        # La contrainte CHECK exige une mise à jour SQL unique des deux champs.
        # FieldFile.save() envoie d'abord le fichier au storage (Cloudinary),
        # puis QuerySet.update() écrit ensemble avatar et chemin enregistré.
        avatar = validated_data.pop("avatar", serializers.empty)
        picture = validated_data.pop("profile_picture", serializers.empty)

        if avatar is not serializers.empty and avatar:
            Profile.objects.filter(pk=instance.pk).update(
                avatar=avatar,
                profile_picture=None,
            )
            instance.refresh_from_db(fields=("avatar", "profile_picture"))
        elif picture is not serializers.empty and picture:
            instance.profile_picture.save(picture.name, picture, save=False)
            Profile.objects.filter(pk=instance.pk).update(
                avatar="",
                profile_picture=instance.profile_picture.name,
            )
            instance.refresh_from_db(fields=("avatar", "profile_picture"))
        elif avatar is not serializers.empty or picture is not serializers.empty:
            updates = {}
            if avatar is not serializers.empty:
                updates["avatar"] = avatar
            if picture is not serializers.empty:
                updates["profile_picture"] = (
                    None if picture is None else picture
                )
            Profile.objects.filter(pk=instance.pk).update(**updates)
            instance.refresh_from_db(fields=tuple(updates))

        # Sauvegarder les autres champs uniquement, sans réécrire avatar/photo.
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if validated_data:
            instance.save(update_fields=tuple(validated_data.keys()))

        return instance

    # def validate_country(self, value):
    #     country = value.strip().upper()
    #     if country and (len(country) != 2 or not country.isalpha()):
    #         raise serializers.ValidationError(
    #             "Utilise un code pays à deux lettres, par exemple NE."
    #         )
    #     return country

    def validate_profile_picture(self, image):
        max_size = 5 * 1024 * 1024
        if image and image.size > max_size:
            raise serializers.ValidationError("La photo ne peut pas dépasser 5 Mo.")
        return image

    def get_best_score(self, profile):
        return profile.user.games.filter(is_completed=True).aggregate(
            best_score=Max("score")
        )["best_score"] or 0

    def get_total_score(self, profile):
        return profile.user.games.filter(is_completed=True).aggregate(
            total_score=Sum("score")
        )["total_score"] or Decimal("0.0")

    def get_total_play(self, profile):
        return profile.user.games.filter(is_completed=True).count()

    def get_completed_without_hint(self, profile):
        return profile.user.games.filter(
            is_completed=True,
            hints_used=0,
        ).count()

    def get_first_try_win(self, profile):
        return profile.user.games.filter(
            is_completed=True,
            hints_used=0,
        ).annotate(
            answer_count=Count("answers"),
            wrong_count=Count("answers", filter=Q(answers__is_correct=False)),
        ).filter(
            answer_count=10,
            wrong_count=0,
        ).count()


class TeamListSerializer(serializers.ModelSerializer):
    """Résumé d'équipe pour le répertoire public."""

    member_count = serializers.IntegerField(read_only=True)
    team_score = serializers.DecimalField(max_digits=10, decimal_places=1, read_only=True)
    leader_country = serializers.SerializerMethodField()
    my_membership_status = serializers.SerializerMethodField()
    my_membership_id = serializers.SerializerMethodField()
    my_current_team_id = serializers.SerializerMethodField()

    class Meta:
        model = Team
        fields = (
            "id", "slug", "team_name", "slogan", "team_picture", "capacity",
            "member_count", "team_score", "leader_country",
            "my_membership_status", "my_membership_id", "my_current_team_id",
        )

    def get_leader_country(self, team):
        if hasattr(team, "leader_country"):
            return team.leader_country
        leader = team.memberships.filter(
            role=TeamMembership.Role.ADMIN,
            status=TeamMembership.Status.APPROVED,
        ).select_related("profile").order_by("created_at").first()
        return leader.profile.country if leader else None

    def get_my_membership_status(self, team):
        if hasattr(team, "my_membership_status"):
            return team.my_membership_status
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return None
        membership = team.memberships.filter(
            profile__user=request.user,
            status__in=(TeamMembership.Status.PENDING, TeamMembership.Status.APPROVED),
        ).only("status").first()
        return membership.status if membership else None

    def get_my_membership_id(self, team):
        if hasattr(team, "my_membership_id"):
            return team.my_membership_id
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return None
        membership = team.memberships.filter(
            profile__user=request.user,
            status__in=(TeamMembership.Status.PENDING, TeamMembership.Status.APPROVED),
        ).only("id").first()
        return membership.id if membership else None

    def get_my_current_team_id(self, team):
        if hasattr(team, "my_current_team_id"):
            return team.my_current_team_id
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return None
        membership = TeamMembership.objects.filter(
            profile__user=request.user,
            status__in=(TeamMembership.Status.PENDING, TeamMembership.Status.APPROVED),
        ).only("team_id").first()
        return membership.team_id if membership else None


class TeamDetailSerializer(TeamListSerializer):
    """Détail d'équipe avec les profils de ses membres approuvés."""

    members = serializers.SerializerMethodField()

    class Meta(TeamListSerializer.Meta):
        fields = TeamListSerializer.Meta.fields + ("created_at", "members")

    def get_members(self, team):
        memberships = team.memberships.filter(
            status=TeamMembership.Status.APPROVED
        ).select_related("profile", "profile__user")
        return [
            {
                **PublicProfileSerializer(membership.profile, context=self.context).data,
                "role": membership.role,
            }
            for membership in memberships
        ]


class TeamCreateSerializer(serializers.ModelSerializer):
    """Valide les champs de création d'une équipe."""

    class Meta:
        model = Team
        fields = ("team_name", "slogan", "team_picture", "capacity")

    def validate_team_name(self, value):
        if Team.objects.filter(team_name__iexact=value.strip()).exists():
            raise serializers.ValidationError("Une équipe porte déjà ce nom.")
        return value.strip()

    def validate_capacity(self, value):
        if not 1 <= value <= 50:
            raise serializers.ValidationError("La capacité doit être comprise entre 1 et 50.")
        return value


class TeamUpdateSerializer(serializers.ModelSerializer):
    """Autorise la mise à jour des informations publiques d'une équipe."""

    class Meta:
        model = Team
        fields = ("team_name", "slogan", "team_picture", "capacity")

    def validate_team_name(self, value):
        value = value.strip()
        queryset = Team.objects.filter(team_name__iexact=value)
        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)
        if queryset.exists():
            raise serializers.ValidationError("Une équipe porte déjà ce nom.")
        return value

    def validate_capacity(self, value):
        if not 1 <= value <= 50:
            raise serializers.ValidationError("La capacité doit être comprise entre 1 et 50.")
        if self.instance:
            active_members = self.instance.memberships.filter(
                status=TeamMembership.Status.APPROVED
            ).count()
            if value < active_members:
                raise serializers.ValidationError(
                    "La capacité ne peut pas être inférieure au nombre de membres actuels."
                )
        return value


class TeamJoinRequestDetailSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="profile.user.username", read_only=True)
    full_name = serializers.CharField(source="profile.full_name", read_only=True)
    profile_picture = serializers.ImageField(source="profile.profile_picture", read_only=True)
    avatar = serializers.CharField(source="profile.avatar", read_only=True)
    level = serializers.IntegerField(source="profile.level", read_only=True)

    class Meta:
        model = TeamMembership
        fields = ("id", "team", "username", "full_name", "profile_picture", "avatar", "level", "created_at")
        read_only_fields = fields


class TeamMembershipSerializer(serializers.ModelSerializer):
    """Résume une demande ou une adhésion pour son gestionnaire."""

    username = serializers.CharField(source="profile.user.username", read_only=True)
    full_name = serializers.CharField(source="profile.full_name", read_only=True)

    class Meta:
        model = TeamMembership
        fields = ("id", "team", "username", "full_name", "role", "status", "created_at")
        read_only_fields = fields


class TeamMessageSerializer(serializers.ModelSerializer):
    """Expose un message avec les seules informations publiques de son auteur."""

    author = serializers.SerializerMethodField()

    class Meta:
        model = TeamMessage
        fields = ("id", "content", "author", "created_at")
        read_only_fields = ("id", "author", "created_at")

    def validate_content(self, value):
        content = value.strip()
        if not content:
            raise serializers.ValidationError("Le message ne peut pas être vide.")
        return content

    def get_author(self, message):
        profile = message.author
        if not profile:
            return None

        picture = None
        if profile.profile_picture:
            try:
                picture = profile.profile_picture.url
            except ValueError:
                picture = None

        request = self.context.get("request")
        if picture and request and not picture.startswith(("http://", "https://")):
            picture = request.build_absolute_uri(picture)

        return {
            "id": profile.pk,
            "username": profile.user.username,
            "full_name": profile.full_name,
            "avatar": profile.avatar,
            "profile_picture": picture,
        }


class FriendshipSerializer(serializers.ModelSerializer):
    """Renvoie le profil opposé à l'utilisateur connecté."""

    friend = serializers.SerializerMethodField()
    requested_by = serializers.CharField(source="requested_by.user.username", read_only=True)

    class Meta:
        model = Friendship
        fields = ("id", "friend", "requested_by", "status", "created_at", "updated_at")

    def get_friend(self, friendship):
        request = self.context["request"]
        own_profile = request.user.profile
        other = (
            friendship.profile_two
            if friendship.profile_one_id == own_profile.id
            else friendship.profile_one
        )
        return PublicProfileSerializer(other, context=self.context).data


class FriendshipRequestSerializer(serializers.Serializer):
    """Identifie le joueur à qui envoyer une demande d'amitié."""

    username = serializers.CharField(max_length=255)


class GameAnswerHistorySerializer(serializers.ModelSerializer):
    """Expose la correction et la réponse donnée dans l'historique du joueur."""

    class Meta:
        model = GameAnswer
        fields = (
            "position",
            "question_text",
            "question_type_snapshot",
            "options_snapshot",
            "hint_snapshot",
            "explanation_snapshot",
            "submitted_answer",
            "correct_answer",
            "is_correct",
            "hint_used",
        )


class GameHistorySerializer(serializers.ModelSerializer):
    """Résumé d'une partie terminée et son récapitulatif pédagogique."""

    correct_answers = serializers.IntegerField(read_only=True)
    wrong_answers = serializers.IntegerField(read_only=True)
    answers = GameAnswerHistorySerializer(many=True, read_only=True)

    class Meta:
        model = Game
        fields = (
            "id",
            "score",
            "hints_used",
            "experience_earned",
            "correct_answers",
            "wrong_answers",
            "played_at",
            "answers",
        )


class ReviewSerializer(serializers.ModelSerializer):
    """Crée un avis pour le profil connecté et expose son auteur en lecture."""

    username = serializers.CharField(source="profile.user.username", read_only=True)
    location = serializers.CharField(source="profile.country", read_only=True)
    profil_picture = serializers.ImageField(source="profile.profile_picture", read_only=True)

    class Meta:
        model = Review
        fields = ("id", "username", "content", "rating", "created_at", "location", "profil_picture")
        read_only_fields = ("id", "username", "created_at")


class NotificationSerializer(serializers.ModelSerializer):
    """Expose les notifications du seul destinataire connecté."""

    sender_username = serializers.CharField(
        source="sender.username",
        read_only=True,
        allow_null=True,
    )

    class Meta:
        model = Notification
        fields = (
            "id",
            "sender_username",
            "notification_type",
            "content",
            "is_read",
            "created_at",
            "content_type",
            "object_id",
        )
        read_only_fields = fields


def leaderboard_queryset(*, country=None, profile_ids=None):
    """Classe les profils par meilleur score complété, avec identifiant comme départage."""
    profiles = Profile.objects.select_related("user").annotate(
        best_score=Coalesce(
            Max(
                "user__games__score",
                filter=Q(user__games__is_completed=True),
            ),
            Value(Decimal("0.0")),  # Si pas de partie, le score vaut 0 (et plus jamais NULL !)
            output_field=DecimalField()
        ),
        total_score=Coalesce(
            Sum(
                "user__games__score",
                filter=Q(user__games__is_completed=True),
            ),
            Value(Decimal("0.0")),
            output_field=DecimalField(max_digits=12, decimal_places=1),
        ),
        total_play_count=Count(
            "user__games",
            filter=Q(user__games__is_completed=True),
            distinct=True,
        ),
        completed_without_hint_count=Count(
            "user__games",
            filter=Q(
                user__games__is_completed=True,
                user__games__hints_used=0,
            ),
            distinct=True,
        ),
    )
    if country:
        profiles = profiles.filter(country__iexact=country)
    if profile_ids is not None:
        profiles = profiles.filter(id__in=profile_ids)
    return profiles.order_by("-total_exp", "user__username", "id")
