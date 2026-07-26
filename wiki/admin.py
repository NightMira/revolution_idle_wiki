from django.contrib import admin
from django.utils.html import format_html, mark_safe
from .models import Orbit, GuideNode, Icon, Category, Achievement, ProfilePost, UserAchievement, UserProgress, UserFavorite
from django.utils.translation import gettext_lazy as _

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug']
    prepopulated_fields = {'slug': ('name',)}

@admin.register(Icon)
class IconAdmin(admin.ModelAdmin):
    list_display = ['name', 'svg_code_preview']
    search_fields = ['name']
    readonly_fields = ['svg_code_preview']

    def svg_code_preview(self, obj):
        if obj.svg_code:
            return format_html(
                '<svg width="48" height="48" viewBox="0 0 124 124" fill="none">{}</svg>',
                mark_safe(obj.svg_code)
            )
        return '-'
    svg_code_preview.allow_tags = True
    svg_code_preview.short_description = "Предпросмотр"


@admin.register(Orbit)
class OrbitAdmin(admin.ModelAdmin):
    list_display = ['name', 'order']
    ordering = ['order']


@admin.register(GuideNode)
class GuideNodeAdmin(admin.ModelAdmin):
    list_display = ['title', 'slug', 'category', 'orbit', 'order', 'is_published']
    list_filter = ['orbit', 'is_published']
    search_fields = ['title', 'short_description']
    prepopulated_fields = {'slug': ('title',)}
    fieldsets = [
        (None, {'fields': ['title', 'slug', 'category', 'orbit', 'order', 'parent']}),
        (_("Контент"), {'fields': ['icon', 'short_description', 'full_guide']}),
        (_("Публикация"), {'fields': ['is_published']}),
    ]

@admin.register(Achievement)
class AchievementAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'type']
    search_fields = ['name', 'description']

@admin.register(UserAchievement)
class UserAchievementAdmin(admin.ModelAdmin):
    list_display = ['user', 'achievement', 'unlocked_at']
    list_filter = ['unlocked_at', 'achievement__type']
    search_fields = ['user__username', 'achievement__name']


@admin.register(UserProgress)
class UserProgressAdmin(admin.ModelAdmin):
    list_display = ['user', 'node', 'completed_at']
    list_filter = ['completed_at']
    search_fields = ['user__username', 'node__title']


@admin.register(UserFavorite)
class UserFavoriteAdmin(admin.ModelAdmin):
    list_display = ['user', 'node', 'added_at']
    list_filter = ['added_at']
    search_fields = ['user__username', 'node__title']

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