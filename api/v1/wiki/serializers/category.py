from rest_framework import serializers
from apps.wiki.models import Category

class CategorySerializer(serializers.ModelSerializer):
    slug = serializers.SlugField(required=False, allow_blank=True, allow_null=True)
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description']

    def validate_slug(self, value):
            # Пустую строку заменяем на None, чтобы модель сгенерировала slug автоматически
            if value in (None, ""):
                return None
            return value