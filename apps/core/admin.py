from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser, UserGroup, InventoryItem, Permission, UserGroupPermission

@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    list_display = (
        "id", "username", "email", "group", "is_superuser", "is_banned",
    )
    list_filter = ("is_staffed", "is_superuser", "is_banned", "group")
    search_fields = ("username", "email")
    readonly_fields = ("created_at", "updated_at")

    fieldsets = UserAdmin.fieldsets + (
        ("Дополнительно", {
            "fields": (
                "avatar", "group", "steam_id", "steam_username", "steam_avatar", "steam_profile_url", "last_steam_sync", "discord_id", "google_id", "apple_id",
                "is_banned", "created_at", "updated_at",
            )
        }),
    )

@admin.register(UserGroup)
class UserGroupAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "color")
    search_fields = ("name",)

@admin.register(InventoryItem)
class InventoryItemAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'item_type', 'item_id', 'acquired_at']
    list_filter = ['item_type', 'acquired_at']
    search_fields = ['user__username']

@admin.register(Permission)
class PermissionAdmin(admin.ModelAdmin):
    list_display = ("id", "key", "name")
    search_fields = ("key",)

@admin.register(UserGroupPermission)
class UserGroupPermissionAdmin(admin.ModelAdmin):
    list_display = ("id", "group", "permission")
    search_fields = ("group", "permission",)
    list_filter = ("group", "permission")