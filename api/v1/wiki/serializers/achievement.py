from rest_framework import serializers
from apps.wiki.models import Achievement

class AchievementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Achievement
        fields = ['id', 'name', 'slug', 'description', 'icon', 'type',
                  'points', 'condition_type', 'condition_value', 'is_hidden']