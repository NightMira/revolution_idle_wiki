from django.db.models import Sum
from rest_framework import serializers

from apps.core.models import CustomUser
from apps.core.services.profile import ProfileService
from apps.core.services.online import OnlineService
from apps.wiki.models import (
    GuideNode,
    UserAchievement,
    UserProgress,
)


class UserSerializer(serializers.ModelSerializer):

    class Meta:
        model = CustomUser
        fields = [
            "id",
            "username",
            "avatar",
        ]


class ProfileSerializer(UserSerializer):

    level = serializers.SerializerMethodField()
    level_progress = serializers.SerializerMethodField()
    points = serializers.SerializerMethodField()
    group = serializers.SerializerMethodField()
    progress = serializers.SerializerMethodField()
    online_status = serializers.SerializerMethodField()

    class Meta(UserSerializer.Meta):
        fields = UserSerializer.Meta.fields + [
            "level",
            "level_progress",
            "points",
            "group",
            "progress",
            "online_status",
        ]

    def get_level(self, obj):
        stats = ProfileService.get_user_statistics(obj)
        return stats["level"]

    def get_points(self, obj):
        stats = ProfileService.get_user_statistics(obj)
        return stats["points"]

    def get_group(self, obj):
        style = ProfileService.get_user_group_style(obj)

        return {
            "id": obj.group_id,
            "name": style["name"],
            "color": style["color"],
            "gradient": style["gradient"],
            "animation": style["animation"],
            "icon_svg": style["icon_svg"],
        }

    def get_level_progress(self, obj):
        stats = ProfileService.get_user_statistics(obj)
        return stats["level_progress"]

    def get_progress(self, obj):
        stats = ProfileService.get_user_statistics(obj)

        return {
            "completed": stats["completed_nodes"],
            "total": stats["total_nodes"],
            "percent": stats["progress_percent"],
        }

    def get_online_status(self, obj):
        return OnlineService.get_status(obj)


class UserListSerializer(serializers.ModelSerializer):

    avatar = serializers.ImageField(read_only=True)

    group = serializers.SerializerMethodField()
    level = serializers.SerializerMethodField()
    progress = serializers.SerializerMethodField()
    online_status = serializers.SerializerMethodField()

    class Meta:
        model = CustomUser

        fields = [
            "id",
            "username",
            "avatar",
            "group",
            "level",
            "progress",
            "online_status",
        ]

    def get_group(self, obj):
        style = ProfileService.get_user_group_style(obj)

        return {
            "id": obj.group_id,
            "name": style["name"],
            "color": style["color"],
            "gradient": style["gradient"],
            "animation": style["animation"],
            "icon_svg": style["icon_svg"],
        }

    def get_level(self, obj):
        points = (
            UserAchievement.objects
            .filter(user=obj)
            .aggregate(
                total=Sum("achievement__points")
            )["total"]
            or 0
        )

        return ProfileService.calculate_level(points)

    def get_progress(self, obj):
        completed = (
            UserProgress.objects
            .filter(user=obj)
            .count()
        )

        total = (
            GuideNode.objects
            .filter(is_published=True)
            .count()
        )

        percent = (
            round(completed / total * 100, 1)
            if total
            else 0
        )

        return {
            "completed": completed,
            "total": total,
            "percent": percent,
        }

    def get_online_status(self, obj):
        return OnlineService.get_status(obj)

class ProfileUpdateSerializer(serializers.ModelSerializer):
    avatar = serializers.ImageField(required=False)

    class Meta:
        model = CustomUser
        fields = [
            'avatar', 'email', 'steam_id', 'discord_id',
            'google_id', 'apple_id'
        ]