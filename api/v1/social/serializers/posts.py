from rest_framework import serializers
from apps.social.models import ProfilePost

class ProfilePostSerializer(serializers.ModelSerializer):
    author = serializers.CharField(source="author.username", read_only=True)
    avatar = serializers.ImageField(source="author.avatar", read_only=True)

    class Meta:
        model = ProfilePost
        fields = ["id", "author", "avatar", "content", "created_at", "updated_at"]