from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser, UserGroup

@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    list_display = (
        "id", "username", "email", "group", "is_staff", "is_superuser", "is_banned",
    )
    list_filter = ("is_staff", "is_superuser", "is_banned", "group")
    search_fields = ("username", "email")
    readonly_fields = ("created_at", "updated_at")

    fieldsets = UserAdmin.fieldsets + (
        ("Дополнительно", {
            "fields": (
                "avatar", "group", "steam_id", "discord_id", "google_id", "apple_id",
                "is_banned", "created_at", "updated_at",
            )
        }),
    )

@admin.register(UserGroup)
class UserGroupAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "color")
    search_fields = ("name",)