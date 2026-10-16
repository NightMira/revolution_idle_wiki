from apps.core.models import UserGroup, InventoryItem

class PermissionsService:
    PERMISSION_CHOICES = {
        'wiki.manage_nodes': 'Управление нодами',
        'wiki.publish_nodes': 'Публикация нод',
        'wiki.manage_achievements': 'Управление достижениями',
        'wiki.manage_themes': 'Управление темами',
        'wiki.manage_categories': 'Управление категориями',
        'wiki.manage_orbits': 'Управление орбитами',
        'core.manage_users': 'Управление пользователями',
        'core.manage_groups': 'Управление группами',
        'social.moderate_posts': 'Модерация постов',
    }

    @staticmethod
    def get_all_user_groups(user):
        """Все группы пользователя (отображаемая + инвентарные)."""
        if not user.is_authenticated:
            return UserGroup.objects.none()
        group_ids = set()
        if user.group_id:
            group_ids.add(user.group_id)
        group_ids.update(
            InventoryItem.objects.filter(user=user, item_type='group').values_list('item_id', flat=True)
        )
        return UserGroup.objects.filter(id__in=group_ids)

    @staticmethod
    def get_all_permissions(user):
        """Собрать все права из всех групп пользователя."""
        if not user.is_authenticated:
            return set()
        perms = set()
        for group in PermissionsService.get_all_user_groups(user):
            perms.update(group.permissions or [])
        return perms

    @staticmethod
    def get_all_permission_choices():
        return PERMISSION_CHOICES

    @staticmethod
    def has_perm(user, perm):
        """Проверить наличие права, учитывая суперпользователя."""
        if not user.is_authenticated:
            return False
        if user.is_staffed:
            return True
        return perm in PermissionsService.get_all_permissions(user)

    # Удобные обёртки (оставлены для совместимости)
    @staticmethod
    def can_edit_node(user):
        return PermissionsService.has_perm(user, 'wiki.manage_nodes')

    @staticmethod
    def can_publish_node(user):
        return PermissionsService.has_perm(user, 'wiki.publish_nodes')

    @staticmethod
    def can_manage_users(user):
        return PermissionsService.has_perm(user, 'core.manage_users')

    @staticmethod
    def can_access_admin(user):
        return PermissionsService.has_perm(user, 'core.manage_users')

    @staticmethod
    def can_moderate_posts(user):
        return PermissionsService.has_perm(user, 'social.moderate_posts')