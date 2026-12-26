from django.urls import path

from authentication.views import CurrentUserView, EmailVerificationView, ResendVerificationView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from authentication.views import RegistrationView
from .views import GameAbandonView, GameAnswerView, GameHintView, GameStartView
from .admin_views import AdminDashboardView
from .admin_players import AdminPlayersView
from .admin_player_detail import AdminPlayerDetailView
from .admin_content import AdminCategoriesView, AdminCategoryDetailView, AdminQuestionsView, AdminQuestionDetailView
from .admin_games import AdminGamesView, AdminGameDetailView
from .admin_progress import AdminProgressView
from .admin_roles import AdminRolesView
from .admin_settings import AdminGameSettingsView
from .social_views import (
    FriendshipDecisionView,
    FriendshipListView,
    FriendshipRequestCreateView,
    FriendshipRequestCancelView,
    FriendshipRequestListView,
    GameHistoryDetailView,
    GameHistoryListView,
    LeaderboardView,
    NotificationListView,
    NotificationReadView,
    OwnProfileView,
    PublicProfileView,
    PublicProfileByUsernameView,
    AccountResetView,
    AccountDeleteView,
    ReviewListCreateView,
    TeamDetailView,
    TeamJoinRequestsView,
    TeamJoinRequestView,
    TeamLeaveView,
    TeamListCreateView,
    TeamMembershipDecisionView,
    TeamMessageListCreateView,
)

urlpatterns = [
    path('admin/dashboard/', AdminDashboardView.as_view(), name='admin-dashboard'),
    path('admin/players/', AdminPlayersView.as_view(), name='admin-players'),
    path('admin/players/<int:pk>/', AdminPlayerDetailView.as_view(), name='admin-player-detail'),
    path('admin/categories/', AdminCategoriesView.as_view(), name='admin-categories'),
    path('admin/categories/<int:pk>/', AdminCategoryDetailView.as_view(), name='admin-category-detail'),
    path('admin/questions/', AdminQuestionsView.as_view(), name='admin-questions'),
    path('admin/questions/<int:pk>/', AdminQuestionDetailView.as_view(), name='admin-question-detail'),
    path('admin/games/', AdminGamesView.as_view(), name='admin-games'),
    path('admin/games/<int:pk>/', AdminGameDetailView.as_view(), name='admin-game-detail'),
    path('admin/progress/', AdminProgressView.as_view(), name='admin-progress'),
    path('admin/roles/', AdminRolesView.as_view(), name='admin-roles'),
    path('admin/roles/<int:pk>/', AdminRolesView.as_view(), name='admin-role-detail'),
    path('admin/settings/', AdminGameSettingsView.as_view(), name='admin-game-settings'),
    path('games/start/', GameStartView.as_view(), name='game-start'),
    path('games/answer/', GameAnswerView.as_view(), name='game-answer'),
    path('games/hint/', GameHintView.as_view(), name='game-hint'),
    path('games/abandon/', GameAbandonView.as_view(), name='game-abandon'),
    path('me/', CurrentUserView.as_view()),
    path('profile/me/', OwnProfileView.as_view(), name='my-profile'),
    path('profiles/<int:pk>/', PublicProfileView.as_view(), name='public-profile'),
    path('profiles/username/<str:username>/', PublicProfileByUsernameView.as_view(), name='public-profile-username'),
    path('me/reset/', AccountResetView.as_view(), name='account-reset'),
    path('me/delete/', AccountDeleteView.as_view(), name='account-delete'),
    path('leaderboard/', LeaderboardView.as_view(), name='leaderboard'),
    path('games/history/', GameHistoryListView.as_view(), name='game-history'),
    path('games/history/<int:pk>/', GameHistoryDetailView.as_view(), name='game-history-detail'),
    path('teams/', TeamListCreateView.as_view(), name='team-list'),
    path('teams/<slug:slug>/', TeamDetailView.as_view(), name='team-detail-slug'),
    path('teams/<slug:slug>/requests/', TeamJoinRequestsView.as_view(), name='team-join-requests'),
    path('teams/<slug:slug>/messages/', TeamMessageListCreateView.as_view(), name='team-messages'),
    # path('teams/<int:pk>/', TeamDetailView.as_view(), name='team-detail'),
    path('teams/<int:team_id>/join/', TeamJoinRequestView.as_view(), name='team-join'),
    path('teams/memberships/<int:membership_id>/decision/', TeamMembershipDecisionView.as_view(), name='team-membership-decision'),
    path('teams/leave/', TeamLeaveView.as_view(), name='team-leave'),
    path('friends/', FriendshipListView.as_view(), name='friend-list'),
    path('friends/requests/', FriendshipRequestListView.as_view(), name='friend-request-list'),
    path('friends/requests/create/', FriendshipRequestCreateView.as_view(), name='friend-request-create'),
    path('friends/requests/<int:friendship_id>/decision/', FriendshipDecisionView.as_view(), name='friend-request-decision'),
    path('friends/requests/<int:friendship_id>/cancel/', FriendshipRequestCancelView.as_view(), name='friend-request-cancel'),
    path('notifications/', NotificationListView.as_view(), name='notification-list'),
    path('notifications/<int:notification_id>/read/', NotificationReadView.as_view(), name='notification-read'),
    path('reviews/', ReviewListCreateView.as_view(), name='review-list'),
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('register/', RegistrationView.as_view(), name='register'),
    path('verify-email/', EmailVerificationView.as_view(), name='verify-email'),
    path('resend-verification/', ResendVerificationView.as_view(), name='resend-verification'),
]