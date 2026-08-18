from rest_framework import serializers
from apps.core.models import UserGroup

class UserGroupSerializer(serializers.ModelSerializer):
    permissions = serializers.ListField(child=serializers.CharField(), required=False, allow_empty=True)

    class Meta:
        model = UserGroup
        fields = ['id', 'name', 'color', 'gradient_colors', 'animation_duration', 'icon', 'permissions']