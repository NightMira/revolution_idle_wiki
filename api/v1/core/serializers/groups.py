from django.db import transaction
from rest_framework import serializers

from apps.core.models import UserGroup, Permission, UserGroupPermission


class UserGroupSerializer(serializers.ModelSerializer):
    # Ключи разрешений, связанных с группой через отдельную таблицу
    permissions = serializers.ListField(
        child=serializers.CharField(),
        required=False,
    )

    # Количество разрешений — только для чтения
    permissions_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = UserGroup
        fields = [
            "id",
            "name",
            "color",
            "gradient_colors",
            "animation_duration",
            "icon",
            "permissions",
            "permissions_count",
        ]

    @transaction.atomic
    def create(self, validated_data):
        permissions = validated_data.pop("permission_links", [])
        group = UserGroup.objects.create(**validated_data)

        UserGroupPermission.objects.bulk_create([
            UserGroupPermission(
                group=group,
                permission=permission,
            )
            for permission in permissions
        ])

        return group

    @transaction.atomic
    def update(self, instance, validated_data):
        # None означает, что поле permissions не передавали:
        # существующие связи нужно сохранить.
        permissions = validated_data.pop("permission_links", None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()

        if permissions is not None:
            UserGroupPermission.objects.filter(group=instance).delete()

            UserGroupPermission.objects.bulk_create([
                UserGroupPermission(
                    group=instance,
                    permission=permission,
                )
                for permission in permissions
            ])

        return instance