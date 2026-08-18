from rest_framework import serializers
from apps.core.models import CustomUser
from apps.core.services.profile import ProfileService

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ["id", "username", "avatar"]

class ProfileSerializer(UserSerializer):
    level = serializers.SerializerMethodField()
    group = serializers.SerializerMethodField()
    progress = serializers.SerializerMethodField()

    class Meta(UserSerializer.Meta):
        fields = UserSerializer.Meta.fields + ["level", "group", "progress"]

    def get_level(self, obj):
        stats = ProfileService.get_user_statistics(obj)
        return stats["level"]

    def get_group(self, obj):
        return {
            "name": ProfileService.get_user_group(obj),
            "color": ProfileService.get_user_group_style(obj)['color'],
            "icon": ProfileService.get_user_group_style(obj)['icon_svg'],
        }

    def get_progress(self, obj):
        stats = ProfileService.get_user_statistics(obj)
        return stats["completed_nodes"]