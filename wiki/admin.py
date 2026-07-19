from django.contrib import admin
from .models import Orbit, GuideNode
from django.utils.translation import gettext_lazy as _

@admin.register(Orbit)
class OrbitAdmin(admin.ModelAdmin):
    list_display = ['name', 'order']
    ordering = ['order']


@admin.register(GuideNode)
class GuideNodeAdmin(admin.ModelAdmin):
    list_display = ['title', 'slug', 'orbit', 'order', 'is_published']
    list_filter = ['orbit', 'is_published']
    search_fields = ['title', 'short_description']
    prepopulated_fields = {'slug': ('title',)}
    fieldsets = [
        (None, {'fields': ['title', 'slug', 'orbit', 'order', 'parent']}),
        (_("Контент"), {'fields': ['icon', 'short_description', 'full_guide']}),
        (_("Публикация"), {'fields': ['is_published']}),
    ]