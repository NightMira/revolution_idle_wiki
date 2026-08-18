from django.contrib import admin
from django.utils.html import format_html, mark_safe
from .models import Orbit, GuideNode, Category, Achievement, UserAchievement, UserFavorite, UserProgress, NodeReward
# from apps.common.models import Icon

@admin.register(NodeReward)
class NodeRewardAdmin(admin.ModelAdmin):
    list_display = ['id', 'reward_type', 'node', 'category', 'achievement', 'group', 'theme']

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug']
    prepopulated_fields = {'slug': ('name',)}

# @admin.register(Icon)
# class IconAdmin(admin.ModelAdmin):
#     list_display = ['name', 'svg_preview']

#     def svg_preview(self, obj):
#         if obj.svg_code:
#             return format_html('<svg width="48" height="48">{}</svg>', mark_safe(obj.svg_code))
#         return '-'

@admin.register(Orbit)
class OrbitAdmin(admin.ModelAdmin):
    list_display = ['name', 'order']

@admin.register(GuideNode)
class GuideNodeAdmin(admin.ModelAdmin):
    list_display = ['title', 'slug', 'category', 'orbit', 'order', 'is_published', 'is_main', 'parent']
    list_filter = ['orbit', 'is_published']
    search_fields = ['title', 'short_description']
    prepopulated_fields = {'slug': ('title',)}
    fieldsets = [
        (None, {'fields': ['title', 'slug', 'category', 'orbit', 'order', 'parent', 'is_main']}),
        ('Контент', {'fields': ['icon', 'short_description', 'full_guide']}),
        ('Публикация', {'fields': ['is_published']}),
    ]

@admin.register(Achievement)
class AchievementAdmin(admin.ModelAdmin):
    list_display = ['name', 'type', 'condition_type', 'condition_value']

@admin.register(UserAchievement)
class UserAchievementAdmin(admin.ModelAdmin):
    list_display = ['user', 'achievement', 'unlocked_at']

@admin.register(UserProgress)
class UserProgressAdmin(admin.ModelAdmin):
    list_display = ['user', 'node', 'completed_at']

@admin.register(UserFavorite)
class UserFavoriteAdmin(admin.ModelAdmin):
    list_display = ['user', 'node', 'added_at']