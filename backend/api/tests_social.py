from urllib.parse import urlparse, parse_qs

from django.contrib.contenttypes.models import ContentType
from django.urls import reverse
from django.core.files.uploadedfile import SimpleUploadedFile
from io import BytesIO
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase
from unittest.mock import patch

from authentication.models import Profile, User
from .models import (
    Friendship,
    Game,
    GameAnswer,
    Notification,
    Question,
    Category,
    Review,
    Team,
    TeamMembership,
    TeamMessage,
)


class SocialApiTests(APITestCase):
    """Couvre les règles d'accès, relations sociales et contenus de profil."""

    def create_player(self, username, *, verified=True, country="NE"):
        user = User.objects.create_user(
            username=username,
            email=f"{username}@example.com",
            password="SecurePass-2026",
        )
        profile = Profile.objects.create(
            user=user,
            full_name=username.title(),
            country=country,
            email_verified=verified,
        )
        return user, profile

    @patch("authentication.serializers.send_verification_email")
    def test_registration_sends_clickable_verification_link(self, send_email):
        response = self.client.post(
            reverse("register"),
            {
                "username": "new-player",
                "email": "new-player@example.com",
                "full_name": "New Player",
                "password": "SecurePass-2026",
                "country": "Niger",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        send_email.assert_called_once()
        link = send_email.call_args.kwargs["verification_url"]
        parsed_link = urlparse(link)
        query = parse_qs(parsed_link.query)
        self.assertEqual(parsed_link.path, "/verify-email")
        verification = self.client.post(
            reverse("verify-email"),
            {"email": query["email"][0], "token": query["token"][0]},
            format="json",
        )
        self.assertEqual(verification.status_code, status.HTTP_200_OK)
        self.assertTrue(
            Profile.objects.get(user__email="new-player@example.com").email_verified
        )

    def test_player_can_update_own_profile_but_not_progression(self):
        user, profile = self.create_player("profile-player")
        self.client.force_authenticate(user=user)

        response = self.client.patch(
            reverse("my-profile"),
            {"full_name": "Nom modifié", "level": 99, "current_exp": 1000},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        profile.refresh_from_db()
        self.assertEqual(profile.full_name, "Nom modifié")
        self.assertEqual(profile.level, 1)
        self.assertEqual(profile.current_exp, 0)

    def test_selecting_avatar_clears_existing_profile_picture(self):
        user, profile = self.create_player("avatar-switch")
        profile.profile_picture = "profile-pictures/previous-photo.jpg"
        profile.save(update_fields=("profile_picture",))
        self.client.force_authenticate(user=user)

        response = self.client.patch(
            reverse("my-profile"),
            {"avatar": "hadiza"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        profile.refresh_from_db()
        self.assertEqual(profile.avatar, "hadiza")
        self.assertFalse(profile.profile_picture)

    def test_uploading_profile_picture_saves_file_to_storage(self):
        user, profile = self.create_player("profile-picture-upload")
        profile.profile_picture = "profile-pictures/previous-photo.jpg"
        profile.save(update_fields=("profile_picture",))
        self.client.force_authenticate(user=user)

        image_buffer = BytesIO()
        Image.new("RGB", (1, 1), color="red").save(image_buffer, format="PNG")
        uploaded_image = SimpleUploadedFile(
            "profile.png",
            image_buffer.getvalue(),
            content_type="image/png",
        )
        storage = Profile._meta.get_field("profile_picture").storage

        with patch.object(
            storage,
            "save",
            return_value="profile-pictures/uploaded.png",
        ) as storage_save:
            response = self.client.patch(
                reverse("my-profile"),
                {"profile_picture": uploaded_image},
                format="multipart",
            )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        storage_save.assert_called_once()
        profile.refresh_from_db()
        self.assertEqual(profile.avatar, "")
        self.assertEqual(profile.profile_picture.name, "profile-pictures/uploaded.png")

    def test_world_leaderboard_orders_by_cumulative_xp(self):
        first_user, first_profile = self.create_player("score-first")
        second_user, second_profile = self.create_player("score-second")
        first_profile.total_exp = 25
        first_profile.save(update_fields=("total_exp",))
        second_profile.total_exp = 80
        second_profile.save(update_fields=("total_exp",))
        Game.objects.create(user=first_user, score=12, is_completed=True)
        Game.objects.create(user=second_user, score=20, is_completed=True)
        Game.objects.create(user=second_user, score=5, is_completed=False)

        response = self.client.get(reverse("leaderboard"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        usernames = [item["username"] for item in response.data["results"]]
        self.assertLess(usernames.index(second_user.username), usernames.index(first_user.username))

    def test_friends_leaderboard_includes_only_self_and_accepted_friends(self):
        own_user, own_profile = self.create_player("friends-rank-own")
        friend_user, friend_profile = self.create_player("friends-rank-friend")
        pending_user, pending_profile = self.create_player("friends-rank-pending")
        stranger_user, stranger_profile = self.create_player("friends-rank-stranger")

        for other_profile, relationship_status in (
            (friend_profile, Friendship.Status.ACCEPTED),
            (pending_profile, Friendship.Status.PENDING),
        ):
            first, second = sorted((own_profile, other_profile), key=lambda item: item.pk)
            Friendship.objects.create(
                profile_one=first,
                profile_two=second,
                requested_by=own_profile,
                status=relationship_status,
            )

        self.client.force_authenticate(user=own_user)
        response = self.client.get(reverse("leaderboard"), {"scope": "friends"})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        usernames = {item["username"] for item in response.data["results"]}
        self.assertSetEqual(
            usernames,
            {own_user.username, friend_user.username},
        )
        self.assertNotIn(pending_user.username, usernames)
        self.assertNotIn(stranger_user.username, usernames)

    def test_team_join_requires_admin_approval_and_notifies_admin(self):
        admin_user, admin_profile = self.create_player("team-admin")
        member_user, member_profile = self.create_player("team-member")
        team = Team.objects.create(team_name="Équipe Sahel")
        TeamMembership.objects.create(
            team=team,
            profile=admin_profile,
            role=TeamMembership.Role.ADMIN,
            status=TeamMembership.Status.APPROVED,
        )

        self.client.force_authenticate(user=member_user)
        join_response = self.client.post(
            reverse("team-join", args=[team.pk]),
            {},
            format="json",
        )
        membership = TeamMembership.objects.get(profile=member_profile)

        self.assertEqual(join_response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(membership.status, TeamMembership.Status.PENDING)
        self.assertTrue(
            Notification.objects.filter(
                recipient=admin_user,
                notification_type=Notification.Type.TEAM_JOIN_REQUEST,
            ).exists()
        )

        self.client.force_authenticate(user=admin_user)
        decision = self.client.post(
            reverse("team-membership-decision", args=[membership.pk]),
            {"decision": "approve"},
            format="json",
        )

        self.assertEqual(decision.status_code, status.HTTP_200_OK)
        membership.refresh_from_db()
        self.assertEqual(membership.status, TeamMembership.Status.APPROVED)


    def test_only_approved_team_members_can_read_and_send_messages(self):
        admin_user, admin_profile = self.create_player("chat-admin")
        member_user, member_profile = self.create_player("chat-member")
        outsider_user, _ = self.create_player("chat-outsider")
        team = Team.objects.create(team_name="Équipe des échanges")
        TeamMembership.objects.create(
            team=team,
            profile=admin_profile,
            role=TeamMembership.Role.ADMIN,
            status=TeamMembership.Status.APPROVED,
        )
        TeamMembership.objects.create(
            team=team,
            profile=member_profile,
            status=TeamMembership.Status.APPROVED,
        )
        messages_url = reverse("team-messages", args=[team.slug])

        self.client.force_authenticate(user=outsider_user)
        denied_history = self.client.get(messages_url)
        denied_send = self.client.post(
            messages_url,
            {"content": "Message non autorisé"},
            format="json",
        )
        self.assertEqual(denied_history.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(denied_send.status_code, status.HTTP_403_FORBIDDEN)
        self.assertFalse(TeamMessage.objects.exists())

        self.client.force_authenticate(user=member_user)
        sent = self.client.post(
            messages_url,
            {"content": "Bonjour à toute l'équipe !"},
            format="json",
        )
        self.assertEqual(sent.status_code, status.HTTP_201_CREATED)
        self.assertEqual(sent.data["author"]["username"], member_user.username)
        self.assertEqual(sent.data["content"], "Bonjour à toute l'équipe !")
        self.assertTrue(
            Notification.objects.filter(
                recipient=admin_user,
                notification_type=Notification.Type.TEAM_MESSAGE,
            ).exists()
        )
        self.assertFalse(
            Notification.objects.filter(
                recipient=member_user,
                notification_type=Notification.Type.TEAM_MESSAGE,
            ).exists()
        )

        self.client.force_authenticate(user=admin_user)
        history = self.client.get(messages_url)
        self.assertEqual(history.status_code, status.HTTP_200_OK)
        self.assertEqual(len(history.data["results"]), 1)
        self.assertEqual(history.data["results"][0]["content"], "Bonjour à toute l'équipe !")

    def test_unverified_approved_member_cannot_access_team_chat(self):
        user, profile = self.create_player("chat-unverified", verified=False)
        team = Team.objects.create(team_name="Équipe vérifiée")
        TeamMembership.objects.create(
            team=team,
            profile=profile,
            role=TeamMembership.Role.ADMIN,
            status=TeamMembership.Status.APPROVED,
        )
        self.client.force_authenticate(user=user)

        response = self.client.get(reverse("team-messages", args=[team.slug]))

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_team_chat_rejects_empty_messages(self):
        user, profile = self.create_player("chat-empty")
        team = Team.objects.create(team_name="Équipe sans vide")
        TeamMembership.objects.create(
            team=team,
            profile=profile,
            role=TeamMembership.Role.ADMIN,
            status=TeamMembership.Status.APPROVED,
        )
        self.client.force_authenticate(user=user)

        response = self.client.post(
            reverse("team-messages", args=[team.slug]),
            {"content": "   "},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(TeamMessage.objects.exists())

    def test_verified_player_can_create_team_and_become_its_admin(self):
        user, profile = self.create_player("new-team-admin")
        self.client.force_authenticate(user=user)

        response = self.client.post(
            reverse("team-list"),
            {
                "team_name": "Les Explorateurs",
                "slogan": "Apprendre ensemble",
                "capacity": 20,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["member_count"], 1)
        self.assertEqual(len(response.data["members"]), 1)
        membership = TeamMembership.objects.get(profile=profile)
        self.assertEqual(membership.role, TeamMembership.Role.ADMIN)
        self.assertEqual(membership.status, TeamMembership.Status.APPROVED)

    def test_team_capacity_is_enforced_when_approving(self):
        admin_user, admin_profile = self.create_player("full-admin")
        member_user, member_profile = self.create_player("waiting-member")
        team = Team.objects.create(team_name="Petite équipe", capacity=1)
        TeamMembership.objects.create(
            team=team,
            profile=admin_profile,
            role=TeamMembership.Role.ADMIN,
            status=TeamMembership.Status.APPROVED,
        )
        pending = TeamMembership.objects.create(
            team=team,
            profile=member_profile,
            status=TeamMembership.Status.PENDING,
        )
        self.client.force_authenticate(user=admin_user)

        response = self.client.post(
            reverse("team-membership-decision", args=[pending.pk]),
            {"decision": "approve"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)
        pending.refresh_from_db()
        self.assertEqual(pending.status, TeamMembership.Status.PENDING)

    def test_friend_request_acceptance_and_notifications(self):
        sender, sender_profile = self.create_player("friend-sender")
        recipient, recipient_profile = self.create_player("friend-recipient")
        self.client.force_authenticate(user=sender)

        sent = self.client.post(
            reverse("friend-request-create"),
            {"username": recipient.username},
            format="json",
        )
        friendship = Friendship.objects.get()
        self.assertEqual(sent.status_code, status.HTTP_201_CREATED)
        self.assertEqual(friendship.status, Friendship.Status.PENDING)
        incoming_notification = Notification.objects.get(
            recipient=recipient,
            notification_type=Notification.Type.FRIEND_REQUEST,
        )
        self.assertFalse(incoming_notification.is_read)

        self.client.force_authenticate(user=recipient)
        accepted = self.client.post(
            reverse("friend-request-decision", args=[friendship.pk]),
            {"decision": "accept"},
            format="json",
        )
        self.assertEqual(accepted.status_code, status.HTTP_200_OK)
        friendship.refresh_from_db()
        incoming_notification.refresh_from_db()
        self.assertEqual(friendship.status, Friendship.Status.ACCEPTED)
        self.assertTrue(incoming_notification.is_read)
        self.assertTrue(Notification.objects.filter(recipient=sender).exists())
        self.assertEqual(
            self.client.get(reverse("friend-list")).status_code,
            status.HTTP_200_OK,
        )

    def test_unverified_user_cannot_create_social_relationship(self):
        user, _ = self.create_player("unverified", verified=False)
        self.client.force_authenticate(user=user)

        response = self.client.post(
            reverse("team-list"),
            {"team_name": "Interdite", "capacity": 10},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertFalse(Team.objects.exists())

    def test_review_creation_uses_authenticated_profile(self):
        user, profile = self.create_player("reviewer")
        self.client.force_authenticate(user=user)

        response = self.client.post(
            reverse("review-list"),
            {"content": "Très bon quiz éducatif.", "rating": 5},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Review.objects.get().profile_id, profile.id)

    def test_notifications_can_only_be_marked_read_by_recipient(self):
        sender, _ = self.create_player("notice-sender")
        recipient, _ = self.create_player("notice-recipient")
        other_user, _ = self.create_player("notice-other")
        category = Category.objects.create(name="Histoire", slug="histoire")
        question = Question.objects.create(
            code="notification-link",
            category=category,
            text="Question ?",
            answer="Réponse",
            options=["Réponse", "Autre"],
        )
        game = Game.objects.create(user=sender)
        game_answer = GameAnswer.objects.create(
            game=game,
            question=question,
            position=1,
            question_text=question.text,
            correct_answer=question.answer,
            question_type_snapshot=question.question_type,
            options_snapshot=question.options,
        )
        notification = Notification.objects.create(
            sender=sender,
            recipient=recipient,
            notification_type=Notification.Type.FRIEND_REQUEST,
            content="Nouvelle notification",
            content_type=ContentType.objects.get_for_model(game_answer),
            object_id=game_answer.pk,
        )

        self.client.force_authenticate(user=other_user)
        forbidden = self.client.post(
            reverse("notification-read", args=[notification.pk]),
            {},
            format="json",
        )
        self.assertEqual(forbidden.status_code, status.HTTP_404_NOT_FOUND)

        self.client.force_authenticate(user=recipient)
        marked = self.client.post(
            reverse("notification-read", args=[notification.pk]),
            {},
            format="json",
        )
        self.assertEqual(marked.status_code, status.HTTP_200_OK)
        notification.refresh_from_db()
        self.assertTrue(notification.is_read)

    def test_team_score_sums_each_approved_members_best_completed_score(self):
        first_user, first_profile = self.create_player("team-score-first")
        second_user, second_profile = self.create_player("team-score-second")
        pending_user, pending_profile = self.create_player("team-score-pending")
        team = Team.objects.create(team_name="Équipe du classement")

        TeamMembership.objects.create(
            team=team,
            profile=first_profile,
            role=TeamMembership.Role.ADMIN,
            status=TeamMembership.Status.APPROVED,
        )
        TeamMembership.objects.create(
            team=team,
            profile=second_profile,
            status=TeamMembership.Status.APPROVED,
        )
        TeamMembership.objects.create(
            team=team,
            profile=pending_profile,
            status=TeamMembership.Status.PENDING,
        )

        Game.objects.create(user=first_user, score=80, is_completed=True)
        Game.objects.create(user=first_user, score=120, is_completed=True)
        Game.objects.create(user=first_user, score=999, is_completed=False)
        Game.objects.create(user=second_user, score=70, is_completed=True)
        Game.objects.create(user=pending_user, score=500, is_completed=True)

        self.assertEqual(team.team_score, 190)

