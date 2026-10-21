# api/v1/wiki/serializers/nodes.py
from rest_framework import serializers
from apps.wiki.models import GuideNode

from rest_framework import serializers
from apps.wiki.models import GuideNode


class NodeSerializer(serializers.ModelSerializer):
    # category = serializers.SerializerMethodField()
    # orbit = serializers.SerializerMethodField()
    # icon = serializers.SerializerMethodField()

    class Meta:
        model = GuideNode
        fields = [
            "id",
            "title",
            "slug",
            "category",
            "orbit",
            "parent",
            "order",
            "icon",
            "short_description",
            "full_guide",
            "is_published",
            "is_main",
            "created_at",
            "updated_at",
        ]

    def get_category(self, obj):
        if not obj.category:
            return None

        return {
            "id": obj.category.id,
            "name": obj.category.name,
            "category_color": obj.category.color,
            "category_icon": obj.category.icon,
        }

    def get_orbit(self, obj):
        if not obj.orbit:
            return None

        return {
            "id": obj.orbit.id,
            "order": obj.orbit.order,
            "name": obj.orbit.name,
        }

    def get_icon(self, obj):
        if not obj.icon:
            return None

        return {
            "id": obj.icon.id,
            "svg_code": obj.icon.svg_code,
        }

class NodeCreateSerializer(serializers.ModelSerializer):
    slug = serializers.SlugField(required=False, allow_blank=True, allow_null=True)

    class Meta:
        model = GuideNode
        fields = [
            "title", "slug", "category", "orbit", "parent",
            "order", "icon", "short_description", "full_guide",
            "is_published", "is_main"
        ]

    def validate_slug(self, value):
        # Пустую строку заменяем на None, чтобы модель сгенерировала slug автоматически
        if value in (None, ""):
            return None
        return value

class NodeListSerializer(serializers.ModelSerializer):
    class Meta:
        model = GuideNode
        fields = ['id', 'title', 'slug']