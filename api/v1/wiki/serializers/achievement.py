from rest_framework import serializers
from apps.wiki.models import Achievement, UserAchievement

from rest_framework import serializers
from apps.wiki.models import Achievement

class AchievementSerializer(serializers.ModelSerializer):
    unlocked = serializers.SerializerMethodField()

    class Meta:
        model = Achievement
        fields = ['id', 'code', 'name', 'slug', 'description', 'icon', 'type',
                  'points', 'condition_type', 'condition_value', 'is_hidden', 'unlocked']

    def get_unlocked(self, obj):
        # вычисляется во view на основе контекста
        user = self.context.get('user')
        if user and user.is_authenticated:
            from apps.wiki.services.achievements import AchievementService
            return AchievementService.has(user, obj)
        return False

class UserAchievementSerializer(serializers.ModelSerializer):
    achievement = AchievementSerializer(read_only=True)
    class Meta:
        model = UserAchievement
        fields = ["id", "achievement", "unlocked_at"]