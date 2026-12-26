from django.contrib.contenttypes.models import ContentType
from django.db import transaction
from django.db.models import Count, Q, Sum, Value, IntegerField, OuterRef, Subquery
from django.db.models.functions import Coalesce
from django.utils import timezone
from datetime import timedelta
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.exceptions import APIException, PermissionDenied, ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from authentication.models import Profile, User
from .models import Friendship, Game, Notification, Review, Team, TeamMembership, TeamMessage
from .social_serializers import (
    FriendshipRequestSerializer,
    FriendshipSerializer,
    GameHistorySerializer,
    NotificationSerializer,
    OwnProfileSerializer,
    PublicProfileSerializer,
    ReviewSerializer,
    TeamCreateSerializer,
    TeamDetailSerializer,
    TeamListSerializer,
    TeamMembershipSerializer,
    TeamUpdateSerializer,
    TeamJoinRequestDetailSerializer,
    TeamMessageSerializer,
    leaderboard_queryset,
)


class Conflict(APIException):
    """HTTP 409 for valid requests that conflict with current social state."""

    status_code = status.HTTP_409_CONFLICT
    default_detail = "Cette action est incompatible avec l'état actuel."
    default_code = "conflict"


def require_verified_profile(user):
    """Les interactions sociales sont réservées aux comptes dont l'adresse est vérifiée."""
    profile = get_object_or_404(Profile, user=user)
    if not profile.email_verified:
        raise PermissionDenied("Vérifie ton adresse e-mail avant d'utiliser les fonctions sociales.")
    return profile


def create_notification(*, sender, recipient, notification_type, content, related_object):
    """Enregistre une notification liée à l'objet qui a déclenché l'événement."""
    Notification.objects.create(
        sender=sender,
        recipient=recipient,
        notification_type=notification_type,
        content=content,
        content_type=ContentType.objects.get_for_model(related_object),
        object_id=related_object.pk,
    )


class OwnProfileView(generics.RetrieveUpdateAPIView):
    """Lit ou modifie les informations du profil connecté."""

    serializer_class = OwnProfileSerializer
    permission_classes = (IsAuthenticated,)
    http_method_names = ("get", "put", "patch", "head", "options")

    def get_object(self):
        return get_object_or_404(
            Profile.objects.select_related("user"),
            user=self.request.user,
        )


class PublicProfileView(generics.RetrieveAPIView):
    """Affiche les informations publiques d'un profil sans données privées."""

    serializer_class = PublicProfileSerializer
    permission_classes = (AllowAny,)
    queryset = Profile.objects.select_related("user")
    lookup_field = "pk"


class PublicProfileByUsernameView(PublicProfileView):
    lookup_field = "user__username"
    lookup_url_kwarg = "username"



class LeaderboardPagination(PageNumberPagination):
    """Limite la taille des réponses du classement pour rester léger côté client."""

    page_size = 50
    page_size_query_param = "page_size"
    max_page_size = 100


class LeaderboardView(generics.ListAPIView):
    """Classe les joueurs par XP cumulé, XP de la semaine ou parmi les amis."""

    serializer_class = PublicProfileSerializer
    permission_classes = (AllowAny,)
    pagination_class = LeaderboardPagination

    def get_queryset(self):
        scope = self.request.query_params.get("scope", "world")
        if scope == "world":
            return leaderboard_queryset()
        if scope == "weekly":
            now = timezone.now()
            local_now = timezone.localtime(now)
            week_start = (local_now - timedelta(days=local_now.weekday())).replace(
                hour=0, minute=0, second=0, microsecond=0
            )
            return (
                leaderboard_queryset()
                .annotate(
                    weekly_exp=Coalesce(
                        Sum(
                            "user__games__experience_earned",
                            filter=Q(
                                user__games__is_completed=True,
                                user__games__played_at__gte=week_start,
                            ),
                        ),
                        Value(0),
                        output_field=IntegerField(),
                    )
                )
                .order_by("-weekly_exp", "user__username", "id")
            )
        if scope == "country":
            if not self.request.user.is_authenticated:
                raise PermissionDenied("Connecte-toi pour consulter le classement de ton pays.")
            profile = require_verified_profile(self.request.user)
            if not profile.country:
                raise ValidationError("Renseigne ton pays dans ton profil pour ce classement.")
            return leaderboard_queryset(country=profile.country)
        if scope == "friends":
            if not self.request.user.is_authenticated:
                raise PermissionDenied("Connecte-toi pour consulter tes amis.")
            own_profile = require_verified_profile(self.request.user)
            friendships = Friendship.objects.filter(
                status=Friendship.Status.ACCEPTED,
            ).filter(
                Q(profile_one=own_profile) | Q(profile_two=own_profile)
            )
            friend_ids = []
            for friendship in friendships:
                friend_ids.append(
                    friendship.profile_two_id
                    if friendship.profile_one_id == own_profile.id
                    else friendship.profile_one_id
                )
            # Le classement entre amis inclut aussi le joueur connecté.
            friend_ids.append(own_profile.id)
            return leaderboard_queryset(profile_ids=friend_ids)
        raise ValidationError({"scope": "Valeurs possibles : world, country, friends, weekly."})


class GameHistoryListView(generics.ListAPIView):
    """Liste uniquement les parties terminées du compte connecté."""

    serializer_class = GameHistorySerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        return (
            Game.objects.filter(user=self.request.user, is_completed=True)
            .prefetch_related("answers")
        )


class GameHistoryDetailView(generics.RetrieveAPIView):
    """Affiche le récapitulatif pédagogique d'une partie appartenant au joueur."""

    serializer_class = GameHistorySerializer
    permission_classes = (IsAuthenticated,)
    lookup_field = "pk"

    def get_queryset(self):
        return Game.objects.filter(
            user=self.request.user,
            is_completed=True,
        ).prefetch_related("answers")


class TeamListCreateView(generics.ListCreateAPIView):
    """Répertoire public des équipes et création réservée aux comptes vérifiés."""

    permission_classes = (AllowAny,)

    def get_serializer_class(self):
        return TeamCreateSerializer if self.request.method == "POST" else TeamListSerializer

    def get_queryset(self):
        queryset = Team.objects.annotate(
            member_count=Count(
                "memberships",
                filter=Q(memberships__status=TeamMembership.Status.APPROVED),
            ),
            leader_country=Subquery(
                TeamMembership.objects.filter(
                    team_id=OuterRef("pk"),
                    role=TeamMembership.Role.ADMIN,
                    status=TeamMembership.Status.APPROVED,
                ).order_by("created_at").values("profile__country")[:1]
            ),
        )
        if self.request.user.is_authenticated:
            profile = Profile.objects.filter(user=self.request.user).first()
            if profile:
                membership = TeamMembership.objects.filter(
                    team_id=OuterRef("pk"),
                    profile=profile,
                    status__in=(TeamMembership.Status.PENDING, TeamMembership.Status.APPROVED),
                )
                queryset = queryset.annotate(
                    my_membership_status=Subquery(membership.values("status")[:1]),
                    my_membership_id=Subquery(membership.values("id")[:1]),
                    my_current_team_id=Subquery(
                        TeamMembership.objects.filter(
                            profile=profile,
                            status__in=(TeamMembership.Status.PENDING, TeamMembership.Status.APPROVED),
                        ).values("team_id")[:1]
                    ),
                )
        scope = self.request.query_params.get("scope", "world")
        if scope == "country":
            if not self.request.user.is_authenticated:
                raise PermissionDenied("Connecte-toi pour consulter le classement des équipes de ton pays.")
            profile = require_verified_profile(self.request.user)
            if not profile.country:
                raise ValidationError("Renseigne ton pays dans ton profil pour ce classement.")
            queryset = queryset.filter(leader_country__iexact=profile.country)
        elif scope != "world":
            raise ValidationError({"scope": "Valeurs possibles : world, country."})
        return queryset.order_by("team_name", "id")

    def create(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            raise PermissionDenied("Connecte-toi pour créer une équipe.")
        profile = require_verified_profile(request.user)
        if TeamMembership.objects.filter(
            profile=profile,
            status__in=(TeamMembership.Status.PENDING, TeamMembership.Status.APPROVED),
        ).exists():
            raise Conflict("Tu as déjà une demande ou une adhésion à une équipe.")

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            team = serializer.save()
            TeamMembership.objects.create(
                team=team,
                profile=profile,
                role=TeamMembership.Role.ADMIN,
                status=TeamMembership.Status.APPROVED,
            )
            team = Team.objects.annotate(
                member_count=Count(
                    "memberships",
                    filter=Q(memberships__status=TeamMembership.Status.APPROVED),
                )
            ).get(pk=team.pk)
        output = TeamDetailSerializer(
            team,
            context=self.get_serializer_context(),
        )
        return Response(output.data, status=status.HTTP_201_CREATED)


class TeamDetailView(generics.RetrieveUpdateAPIView):
    """Expose les détails d'une équipe ; seul son chef peut modifier ses informations."""

    serializer_class = TeamDetailSerializer
    permission_classes = (AllowAny,)
    lookup_field = "slug"
    lookup_url_kwarg = "slug"
    queryset = Team.objects.annotate(
        member_count=Count(
            "memberships",
            filter=Q(memberships__status=TeamMembership.Status.APPROVED),
        )
    )

    def get_serializer_class(self):
        if self.request.method in ("PUT", "PATCH"):
            return TeamUpdateSerializer
        return TeamDetailSerializer

    def update(self, request, *args, **kwargs):
        profile = require_verified_profile(request.user)
        team = self.get_object()
        is_admin = TeamMembership.objects.filter(
            team=team,
            profile=profile,
            role=TeamMembership.Role.ADMIN,
            status=TeamMembership.Status.APPROVED,
        ).exists()
        if not is_admin:
            raise PermissionDenied("Seul le chef de l'équipe peut modifier ses paramètres.")
        response = super().update(request, *args, **kwargs)
        team.refresh_from_db()
        return Response(TeamDetailSerializer(
            team,
            context=self.get_serializer_context(),
        ).data)


class TeamJoinRequestsView(generics.ListAPIView):
    """Liste les demandes en attente ; visible uniquement par le chef de l'équipe."""

    serializer_class = TeamJoinRequestDetailSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        profile = require_verified_profile(self.request.user)
        team = get_object_or_404(Team, slug=self.kwargs["slug"])
        is_admin = TeamMembership.objects.filter(
            team=team,
            profile=profile,
            role=TeamMembership.Role.ADMIN,
            status=TeamMembership.Status.APPROVED,
        ).exists()
        if not is_admin:
            raise PermissionDenied("Seul le chef de l'équipe peut consulter les demandes.")
        requests = TeamMembership.objects.filter(
            team=team,
            status=TeamMembership.Status.PENDING,
        ).select_related("profile__user").order_by("created_at")
        request_ids = list(requests.values_list("id", flat=True))
        if request_ids:
            request_content_type = ContentType.objects.get_for_model(TeamMembership)
            Notification.objects.filter(
                recipient=self.request.user,
                content_type=request_content_type,
                object_id__in=request_ids,
                notification_type=Notification.Type.TEAM_JOIN_REQUEST,
                is_read=False,
            ).update(is_read=True)
        return requests


class TeamMessagePagination(PageNumberPagination):
    """Charge l'historique par blocs pour limiter les réponses sur mobile."""

    page_size = 30
    page_size_query_param = "page_size"
    max_page_size = 50


class TeamMessageListCreateView(generics.ListCreateAPIView):
    """Historique et envoi de messages accessibles aux membres approuvés."""

    serializer_class = TeamMessageSerializer
    permission_classes = (IsAuthenticated,)
    pagination_class = TeamMessagePagination

    def get_team_and_profile(self):
        profile = require_verified_profile(self.request.user)
        team = get_object_or_404(Team, slug=self.kwargs["slug"])
        is_member = TeamMembership.objects.filter(
            team=team,
            profile=profile,
            status=TeamMembership.Status.APPROVED,
        ).exists()
        if not is_member:
            raise PermissionDenied("Le chat est réservé aux membres approuvés de cette équipe.")
        return team, profile

    def get_queryset(self):
        team, _profile = self.get_team_and_profile()
        return (
            TeamMessage.objects.filter(team=team)
            .select_related("author__user")
            .order_by("-created_at", "-id")
        )

    def perform_create(self, serializer):
        team, profile = self.get_team_and_profile()
        with transaction.atomic():
            message = serializer.save(team=team, author=profile)
            members = (
                TeamMembership.objects.filter(
                    team=team,
                    status=TeamMembership.Status.APPROVED,
                )
                .exclude(profile=profile)
                .select_related("profile__user")
            )
            for membership in members:
                create_notification(
                    sender=self.request.user,
                    recipient=membership.profile.user,
                    notification_type=Notification.Type.TEAM_MESSAGE,
                    content=f"Nouveau message de {profile.full_name} dans {team.team_name}.",
                    related_object=message,
                )


class AccountResetView(APIView):
    permission_classes = (IsAuthenticated,)

    def post(self, request):
        profile = get_object_or_404(Profile, user=request.user)
        Game.objects.filter(user=request.user).delete()
        profile.level = 1
        profile.current_exp = 0
        profile.save(update_fields=("level", "current_exp"))
        return Response({"detail": "Progression réinitialisée.", "level": 1, "current_exp": 0})


class AccountDeleteView(APIView):
    permission_classes = (IsAuthenticated,)

    def post(self, request):
        user = request.user
        user.delete()
        return Response({"detail": "Compte supprimé."}, status=status.HTTP_200_OK)


class TeamJoinRequestView(APIView):
    """Crée une demande d'adhésion, sans rejoindre immédiatement l'équipe."""

    permission_classes = (IsAuthenticated,)

    def post(self, request, team_id):
        profile = require_verified_profile(request.user)
        team = get_object_or_404(Team, pk=team_id)
        current_membership = TeamMembership.objects.filter(
            profile=profile,
            status__in=(TeamMembership.Status.PENDING, TeamMembership.Status.APPROVED),
        ).first()
        if current_membership:
            if current_membership.team_id == team.id:
                return Response(
                    TeamMembershipSerializer(current_membership).data,
                    status=status.HTTP_200_OK,
                )
            raise Conflict("Tu as déjà une demande ou une adhésion à une autre équipe.")

        with transaction.atomic():
            membership = TeamMembership.objects.create(
                team=team,
                profile=profile,
                status=TeamMembership.Status.PENDING,
            )
            admins = TeamMembership.objects.filter(
                team=team,
                role=TeamMembership.Role.ADMIN,
                status=TeamMembership.Status.APPROVED,
            ).select_related("profile__user")
            for admin_membership in admins:
                create_notification(
                    sender=request.user,
                    recipient=admin_membership.profile.user,
                    notification_type=Notification.Type.TEAM_JOIN_REQUEST,
                    content=f"{profile.full_name} demande à rejoindre {team.team_name}.",
                    related_object=membership,
                )
        return Response(
            TeamMembershipSerializer(membership).data,
            status=status.HTTP_201_CREATED,
        )


class TeamMembershipDecisionView(APIView):
    """Permet à un administrateur approuvé d'accepter ou refuser une demande."""

    permission_classes = (IsAuthenticated,)

    def post(self, request, membership_id):
        profile = require_verified_profile(request.user)
        decision = request.data.get("decision")
        if decision not in ("approve", "reject"):
            raise ValidationError({"decision": "Valeurs possibles : approve, reject."})

        with transaction.atomic():
            membership = get_object_or_404(
                TeamMembership.objects.select_for_update().select_related("team", "profile__user"),
                pk=membership_id,
            )
            is_admin = TeamMembership.objects.filter(
                team=membership.team,
                profile=profile,
                role=TeamMembership.Role.ADMIN,
                status=TeamMembership.Status.APPROVED,
            ).exists()
            if not is_admin:
                raise PermissionDenied("Seuls les administrateurs de l'équipe peuvent décider.")
            if membership.status != TeamMembership.Status.PENDING:
                raise Conflict("Cette demande a déjà été traitée.")

            if decision == "approve":
                team = Team.objects.select_for_update().get(pk=membership.team_id)
                member_count = TeamMembership.objects.filter(
                    team=team,
                    status=TeamMembership.Status.APPROVED,
                ).count()
                if member_count >= team.capacity:
                    raise Conflict("La capacité maximale de cette équipe est atteinte.")
                membership.status = TeamMembership.Status.APPROVED
            else:
                membership.status = TeamMembership.Status.REJECTED
            membership.save(update_fields=("status",))
            request_content_type = ContentType.objects.get_for_model(membership)
            Notification.objects.filter(
                recipient=request.user,
                content_type=request_content_type,
                object_id=membership.pk,
                notification_type=Notification.Type.TEAM_JOIN_REQUEST,
                is_read=False,
            ).update(is_read=True)
            create_notification(
                sender=request.user,
                recipient=membership.profile.user,
                notification_type=Notification.Type.TEAM_MEMBERSHIP,
                content=(
                    f"Ta demande pour {membership.team.team_name} a été "
                    f"{'acceptée' if decision == 'approve' else 'refusée'}."
                ),
                related_object=membership,
            )
        return Response(TeamMembershipSerializer(membership).data)


class TeamLeaveView(APIView):
    """Retire le joueur d'une équipe et transfère son rôle d'admin si nécessaire."""

    permission_classes = (IsAuthenticated,)

    def post(self, request):
        profile = require_verified_profile(request.user)
        with transaction.atomic():
            membership = get_object_or_404(
                TeamMembership.objects.select_for_update().select_related("team"),
                profile=profile,
                status=TeamMembership.Status.APPROVED,
            )
            team = Team.objects.select_for_update().get(pk=membership.team_id)
            if membership.role == TeamMembership.Role.ADMIN:
                successor = (
                    TeamMembership.objects.filter(
                        team=team,
                        status=TeamMembership.Status.APPROVED,
                    )
                    .exclude(pk=membership.pk)
                    .order_by("created_at")
                    .first()
                )
                if successor:
                    successor.role = TeamMembership.Role.ADMIN
                    successor.save(update_fields=("role",))
                else:
                    team.delete()
                    return Response(status=status.HTTP_204_NO_CONTENT)
            membership.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class FriendshipListView(generics.ListAPIView):
    """Liste les amis acceptés du compte connecté."""

    serializer_class = FriendshipSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        profile = require_verified_profile(self.request.user)
        return Friendship.objects.filter(
            status=Friendship.Status.ACCEPTED,
        ).filter(Q(profile_one=profile) | Q(profile_two=profile)).select_related(
            "profile_one__user",
            "profile_two__user",
            "requested_by__user",
        )


class FriendshipRequestListView(generics.ListAPIView):
    """Liste les demandes en attente envoyées ou reçues."""

    serializer_class = FriendshipSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        profile = require_verified_profile(self.request.user)
        return Friendship.objects.filter(
            status=Friendship.Status.PENDING,
        ).filter(Q(profile_one=profile) | Q(profile_two=profile)).select_related(
            "profile_one__user",
            "profile_two__user",
            "requested_by__user",
        )


class FriendshipRequestCreateView(APIView):
    """Envoie une demande d'amitié ou accepte automatiquement une demande réciproque."""

    permission_classes = (IsAuthenticated,)

    def post(self, request):
        sender = require_verified_profile(request.user)
        serializer = FriendshipRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        target_user = get_object_or_404(
            User.objects.select_related("profile"),
            username__iexact=serializer.validated_data["username"],
        )
        recipient = get_object_or_404(Profile, user=target_user)
        if sender.pk == recipient.pk:
            raise ValidationError({"username": "Tu ne peux pas t'ajouter toi-même."})
        if not recipient.email_verified:
            raise ValidationError({"username": "Ce joueur n'a pas encore vérifié son adresse e-mail."})

        first, second = sorted((sender, recipient), key=lambda item: item.pk)
        with transaction.atomic():
            friendship = Friendship.objects.select_for_update().filter(
                profile_one=first,
                profile_two=second,
            ).first()
            if friendship and friendship.status == Friendship.Status.ACCEPTED:
                raise Conflict("Vous êtes déjà amis.")
            if friendship and friendship.status == Friendship.Status.PENDING:
                if friendship.requested_by_id == sender.pk:
                    return Response(
                        FriendshipSerializer(friendship, context={"request": request}).data,
                        status=status.HTTP_200_OK,
                    )
                friendship.status = Friendship.Status.ACCEPTED
                friendship.save(update_fields=("status", "updated_at"))
                friendship_content_type = ContentType.objects.get_for_model(friendship)
                Notification.objects.filter(
                    recipient=request.user,
                    content_type=friendship_content_type,
                    object_id=friendship.pk,
                    notification_type=Notification.Type.FRIEND_REQUEST,
                    is_read=False,
                ).update(is_read=True)
                create_notification(
                    sender=request.user,
                    recipient=target_user,
                    notification_type=Notification.Type.FRIEND_REQUEST,
                    content=f"{sender.full_name} a accepté ta demande d'amitié.",
                    related_object=friendship,
                )
                return Response(
                    FriendshipSerializer(friendship, context={"request": request}).data,
                    status=status.HTTP_200_OK,
                )

            if friendship is None:
                friendship = Friendship.objects.create(
                    profile_one=first,
                    profile_two=second,
                    requested_by=sender,
                    status=Friendship.Status.PENDING,
                )
            else:
                friendship.requested_by = sender
                friendship.status = Friendship.Status.PENDING
                friendship.save(update_fields=("requested_by", "status", "updated_at"))
            create_notification(
                sender=request.user,
                recipient=target_user,
                notification_type=Notification.Type.FRIEND_REQUEST,
                content=f"{sender.full_name} t'a envoyé une demande d'amitié.",
                related_object=friendship,
            )
        return Response(
            FriendshipSerializer(friendship, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class FriendshipRequestCancelView(APIView):
    """Permet uniquement à l'expéditeur d'annuler sa demande encore en attente."""

    permission_classes = (IsAuthenticated,)

    def delete(self, request, friendship_id):
        profile = require_verified_profile(request.user)
        with transaction.atomic():
            friendship = get_object_or_404(
                Friendship.objects.select_for_update(),
                pk=friendship_id,
                status=Friendship.Status.PENDING,
                requested_by=profile,
            )
            recipient_id = (
                friendship.profile_two.user_id
                if friendship.profile_one_id == profile.pk
                else friendship.profile_one.user_id
            )
            content_type = ContentType.objects.get_for_model(friendship)
            Notification.objects.filter(
                recipient_id=recipient_id,
                content_type=content_type,
                object_id=friendship.pk,
                notification_type=Notification.Type.FRIEND_REQUEST,
            ).delete()
            friendship.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class FriendshipDecisionView(APIView):
    """Accepte ou refuse une demande reçue par le joueur connecté."""

    permission_classes = (IsAuthenticated,)

    def post(self, request, friendship_id):
        recipient = require_verified_profile(request.user)
        decision = request.data.get("decision")
        if decision not in ("accept", "reject"):
            raise ValidationError({"decision": "Valeurs possibles : accept, reject."})
        with transaction.atomic():
            friendship = get_object_or_404(
                Friendship.objects.select_for_update().select_related(
                    "profile_one__user",
                    "profile_two__user",
                    "requested_by__user",
                ),
                pk=friendship_id,
            )
            if friendship.requested_by_id == recipient.pk:
                raise PermissionDenied("Tu ne peux pas répondre à une demande que tu as envoyée.")
            if recipient.pk not in (friendship.profile_one_id, friendship.profile_two_id):
                raise PermissionDenied("Cette demande ne t'est pas destinée.")
            if friendship.status != Friendship.Status.PENDING:
                raise Conflict("Cette demande a déjà été traitée.")
            friendship.status = (
                Friendship.Status.ACCEPTED
                if decision == "accept"
                else Friendship.Status.REJECTED
            )
            friendship.save(update_fields=("status", "updated_at"))
            friendship_content_type = ContentType.objects.get_for_model(friendship)
            Notification.objects.filter(
                recipient=request.user,
                content_type=friendship_content_type,
                object_id=friendship.pk,
                notification_type=Notification.Type.FRIEND_REQUEST,
                is_read=False,
            ).update(is_read=True)
            requester = friendship.requested_by.user
            create_notification(
                sender=request.user,
                recipient=requester,
                notification_type=Notification.Type.FRIEND_REQUEST,
                content=f"{recipient.full_name} a {'accepté' if decision == 'accept' else 'refusé'} ta demande d'amitié.",
                related_object=friendship,
            )
        return Response(FriendshipSerializer(friendship, context={"request": request}).data)


class NotificationListView(generics.ListAPIView):
    """Liste uniquement les notifications du joueur connecté."""

    serializer_class = NotificationSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        return Notification.objects.filter(
            recipient=self.request.user
        ).select_related("sender", "content_type")


class NotificationReadView(APIView):
    """Marque comme lue une notification appartenant au joueur connecté."""

    permission_classes = (IsAuthenticated,)

    def post(self, request, notification_id):
        notification = get_object_or_404(
            Notification,
            pk=notification_id,
            recipient=request.user,
        )
        if not notification.is_read:
            notification.is_read = True
            notification.save(update_fields=("is_read",))
        return Response(NotificationSerializer(notification).data)


class ReviewListCreateView(generics.ListCreateAPIView):
    """Expose les avis publiquement ; la création demande un compte vérifié."""

    serializer_class = ReviewSerializer
    permission_classes = (AllowAny,)
    queryset = Review.objects.select_related("profile__user")

    def create(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            raise PermissionDenied("Connecte-toi pour publier un avis.")
        profile = require_verified_profile(request.user)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        review = serializer.save(profile=profile)
        return Response(
            self.get_serializer(review).data,
            status=status.HTTP_201_CREATED,
        )
