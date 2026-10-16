from rest_framework import serializers


class SteamConnectionSerializer(serializers.Serializer):
    connected = serializers.BooleanField()
    steam_id = serializers.CharField(allow_null=True, required=False)
    username = serializers.CharField(allow_null=True, required=False)
    avatar = serializers.URLField(allow_null=True, required=False)
    profile_url = serializers.URLField(allow_null=True, required=False)
    last_sync = serializers.DateTimeField(allow_null=True, required=False)


class SteamProfileSerializer(serializers.Serializer):
    steam_id = serializers.CharField()
    username = serializers.CharField(allow_null=True)
    avatar = serializers.URLField(allow_null=True)
    profile_url = serializers.URLField(allow_null=True)
    level = serializers.IntegerField(allow_null=True, required=False)


class SteamAchievementSerializer(serializers.Serializer):
    api_name = serializers.CharField(required=False)
    name = serializers.CharField()
    description = serializers.CharField(allow_blank=True, required=False)
    icon = serializers.URLField(allow_null=True, required=False)
    icon_gray = serializers.URLField(allow_null=True, required=False)
    achieved = serializers.BooleanField()
    unlock_time = serializers.DateTimeField(allow_null=True, required=False)


class SteamAchievementsResponseSerializer(serializers.Serializer):
    achievements = SteamAchievementSerializer(many=True)
    game = serializers.DictField(required=False)


class SteamGameSerializer(serializers.Serializer):
    appid = serializers.IntegerField()
    name = serializers.CharField()
    playtime_forever = serializers.IntegerField(required=False)
    img_icon_url = serializers.CharField(required=False)
    img_logo_url = serializers.CharField(required=False)


class SteamLevelSerializer(serializers.Serializer):
    level = serializers.IntegerField(allow_null=True)