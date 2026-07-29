from django.contrib import admin
from .models import  ProfilePost

@admin.register(ProfilePost)
class ProfilePostAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "author",
        "target_user",
        "created_at",
        "updated_at",
    )

    list_filter = (
        "created_at",
        "updated_at",
    )

    search_fields = (
        "author__username",
        "target_user__username",
        "content",
    )

    autocomplete_fields = (
        "author",
        "target_user",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    ordering = (
        "-created_at",
    )