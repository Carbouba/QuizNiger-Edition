from django.contrib import admin
from .models import Profile, User

class UserAdmin(admin.ModelAdmin):
    list_display = ("username", "email", "is_active", "date_joined")
    search_fields = ("username", "email")
    list_filter = ("is_active", "is_staff")


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    """Permet de consulter et modérer les profils de joueurs."""

    list_display = ("full_name", "user", "level", "country", "email_verified")
    list_filter = ("level", "country", "email_verified")
    search_fields = ("full_name", "user__username", "user__email")
    readonly_fields = ("user", "level", "current_exp")


admin.site.register(User, UserAdmin)