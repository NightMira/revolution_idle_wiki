from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import CustomUser, UserGroup


@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):

    fieldsets = UserAdmin.fieldsets + (
        (
            "Дополнительно",
            {
                "fields": (
                    "avatar",
                    "group",
                    "steam_id",
                    "discord_id",
                    "google_id",
                    "apple_id",
                    "is_banned",
                    "created_at",
                    "updated_at",
                )
            },
        ),
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )


@admin.register(UserGroup)
class UserGroupAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "name",
    )

    search_fields = (
        "name",
    )