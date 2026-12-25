from django.contrib import admin
from import_export.admin import ImportExportModelAdmin

from .models import (
    Category,
    Friendship,
    Game,
    GameAnswer,
    Notification,
    Question,
    Review,
    Team,
    TeamMembership,
    TeamMessage,
)


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    """Facilite le classement et la recherche des catégories du quiz."""

    list_display = ("name", "slug", "is_active", "created_at")
    list_filter = ("is_active",)
    search_fields = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Question)
class QuestionAdmin(ImportExportModelAdmin):  # <--- On change admin.ModelAdmin par ImportExportModelAdmin
    """Permet de gérer et d'importer/exporter la banque de questions en CSV/Excel."""
    list_display = ("code", "text_preview", "question_type", "category", "is_active", "updated_at")
    list_filter = ("is_active", "category")
    search_fields = ("code", "text", "answer", "explanation")
    autocomplete_fields = ("category",)
    list_select_related = ("category",)
    fieldsets = (
        ("Question", {"fields": ("code", "category", "text", "question_type", "options", "is_active")}),
        ("Réponse et pédagogie", {"fields": ("answer", "hint", "explanation", "source")}),
    )

    @admin.display(description="Question")
    def text_preview(self, question):
        return question.text[:80]


class GameAnswerInline(admin.TabularInline):
    """Affiche les réponses sans permettre de modifier un résultat historique."""

    model = GameAnswer
    extra = 0
    can_delete = False
    readonly_fields = (
        "question",
        "position",
        "submitted_answer",
        "correct_answer",
        "is_correct",
        "hint_used",
    )


@admin.register(Game)
class GameAdmin(admin.ModelAdmin):
    """Permet de consulter les parties terminées et leurs réponses."""

    list_display = ("id", "user", "score", "hints_used", "is_completed", "played_at")
    list_filter = ("is_completed", "played_at")
    search_fields = ("user__username", "user__email")
    readonly_fields = ("session_key", "score", "experience_earned", "played_at")
    inlines = (GameAnswerInline,)


@admin.register(Team)
class TeamAdmin(admin.ModelAdmin):
    """Facilite la modération et l'inspection des équipes."""

    list_display = ("team_name", "capacity", "created_at")
    search_fields = ("team_name", "slogan")
    readonly_fields = ("created_at",)


@admin.register(TeamMembership)
class TeamMembershipAdmin(admin.ModelAdmin):
    """Permet à l'administration de vérifier les demandes et rôles d'équipe."""

    list_display = ("profile", "team", "role", "status", "created_at")
    list_filter = ("status", "role", "created_at")
    search_fields = ("profile__full_name", "profile__user__username", "team__team_name")
    readonly_fields = ("created_at",)


@admin.register(TeamMessage)
class TeamMessageAdmin(admin.ModelAdmin):
    """Permet de consulter et modérer l'historique des chats d'équipe."""

    list_display = ("team", "author", "created_at")
    list_filter = ("created_at",)
    search_fields = ("team__team_name", "author__full_name", "author__user__username", "content")
    readonly_fields = ("team", "author", "content", "created_at")
    list_select_related = ("team", "author__user")

    def has_add_permission(self, request):
        # Les messages sont créés uniquement depuis l'API authentifiée du chat.
        return False


@admin.register(Friendship)
class FriendshipAdmin(admin.ModelAdmin):
    """Expose les demandes d'amitié et leur statut pour modération."""

    list_display = ("profile_one", "profile_two", "requested_by", "status", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("profile_one__full_name", "profile_two__full_name")
    readonly_fields = ("created_at", "updated_at")


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    """Permet d'inspecter les notifications sans modifier leur historique."""

    list_display = ("recipient", "notification_type", "is_read", "created_at")
    list_filter = ("notification_type", "is_read", "created_at")
    search_fields = ("recipient__username", "content")
    readonly_fields = (
        "sender",
        "recipient",
        "notification_type",
        "content",
        "created_at",
        "content_type",
        "object_id",
    )


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    """Permet de modérer les avis publiés."""

    list_display = ("profile", "rating", "created_at")
    list_filter = ("rating", "created_at")
    search_fields = ("profile__full_name", "content")
    readonly_fields = ("profile", "content", "rating", "created_at")
