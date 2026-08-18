# api/v1/wiki/serializers/nodes.py
from rest_framework import serializers
from apps.wiki.models import GuideNode

class NodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = GuideNode
        fields = [
            "id", "title", "slug", "category", "orbit", "parent",
            "order", "icon", "short_description", "full_guide",
            "is_published", "is_main", "created_at", "updated_at"
        ]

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