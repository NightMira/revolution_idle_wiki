# apps/core/services/permissions.py

from apps.core.models import (
    UserGroup,
    InventoryItem,
    Permission,
)


class PermissionsService:
    @staticmethod
    def get_all_user_groups(user):
        if not user.is_authenticated:
            return UserGroup.objects.none()

        group_ids = InventoryItem.objects.filter(
            user=user,
            item_type="group",
        ).values_list("item_id", flat=True)

        from django.db.models import Q

        return UserGroup.objects.filter(
            Q(id=user.group_id) | Q(id__in=group_ids)
        ).distinct()

    @staticmethod
    def get_all_permissions(user):
        if not user.is_authenticated:
            return set()

        return set(
            Permission.objects.filter(
                group_links__group__in=(
                    PermissionsService.get_all_user_groups(user)
                ),
            ).values_list("key", flat=True)
        )

    @staticmethod
    def has_perm(user, permission_key):
        if not user.is_authenticated:
            return False

        # Django-суперпользователь имеет полный доступ.
        if user.is_superuser or user.is_staffed:
            return True
        
        return permission_key in (
            PermissionsService.get_all_permissions(user)
        )

    @staticmethod
    def can_manage_permissions(user):
        return bool(
            user.is_authenticated
            and (user.is_superuser or user.is_staffed)
        )

    @staticmethod
    def get_all_permission_choices():
        return set(Permission.objects.order_by("key"))
            