from django.contrib import admin
from django.utils.html import format_html, mark_safe
from .models import Icon

@admin.register(Icon)
class IconAdmin(admin.ModelAdmin):
    list_display = ['name', 'svg_preview']
    search_fields = ['name']
    readonly_fields = ['svg_preview']

    def svg_preview(self, obj):
        if obj.svg_code:
            return format_html(
                '<svg width="48" height="48" viewBox="0 0 124 124" fill="none">{}</svg>',
                mark_safe(obj.svg_code)
            )
        return '-'
    svg_preview.short_description = "Предпросмотр"