# api/v1/permissions.py


from rest_framework.permissions import BasePermission

from apps.core.services.permissions import PermissionsService


class HasPermissionBase(BasePermission):
    required_permission = None

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        if self.required_permission is None:
            return False

        return PermissionsService.has_perm(
            request.user,
            self.required_permission,
        )


class CanManageNodes(HasPermissionBase):
    required_permission = "wiki.manage_nodes"


class CanPublishNodes(HasPermissionBase):
    required_permission = "wiki.publish_nodes"


class CanManageAchievements(HasPermissionBase):
    required_permission = "wiki.manage_achievements"


class CanManageThemes(HasPermissionBase):
    required_permission = "wiki.manage_themes"


class CanManageCategories(HasPermissionBase):
    required_permission = "wiki.manage_categories"


class CanManageOrbits(HasPermissionBase):
    required_permission = "wiki.manage_orbits"


class CanManageUsers(HasPermissionBase):
    required_permission = "core.manage_users"


class CanManageGroups(HasPermissionBase):
    required_permission = "core.manage_groups"


class CanModeratePosts(HasPermissionBase):
    required_permission = "social.moderate_posts"


class CanManagePermissions(BasePermission):
    """Управление каталогом прав и назначениями прав группам."""

    def has_permission(self, request, view):
        user = request.user

        return bool(
            user
            and user.is_authenticated
            and (user.is_superuser or user.is_staffed)
        )


class CanAccessAdmin(BasePermission):
    """Доступ к административным функциям пользователей."""

    def has_permission(self, request, view):
        user = request.user

        return bool(
            user
            and user.is_authenticated
            and (
                user.is_superuser
                or PermissionsService.has_perm(
                    user,
                    "core.manage_users",
                )
            )
        )
