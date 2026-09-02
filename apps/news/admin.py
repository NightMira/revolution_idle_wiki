from django.contrib import admin
from .models import NewsCategory, NewsPost

@admin.register(NewsCategory)
class NewsCategoryAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'slug', 'order']
    prepopulated_fields = {'slug': ('name',)}

@admin.register(NewsPost)
class NewsPostAdmin(admin.ModelAdmin):
    list_display = ['id', 'title', 'author_type', 'author_name', 'category', 'is_published', 'created_at']
    list_filter = ['is_published', 'category', 'author_type']
    search_fields = ['title', 'content']
    prepopulated_fields = {'slug': ('title',)}