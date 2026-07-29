from rest_framework import serializers
from apps.wiki.models import UserProgress

class UserProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProgress
        fields = ["id", "user", "node", "completed_at"]