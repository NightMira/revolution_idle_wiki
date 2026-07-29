class PermissionsService:
    @staticmethod
    def can_edit_node(user) -> bool:
        return user.is_authenticated and (user.is_staff or user.is_superuser)

    @staticmethod
    def can_delete_post(user) -> bool:
        return user.is_authenticated and (user.is_staff or user.is_superuser)

    @staticmethod
    def can_manage_users(user) -> bool:
        return user.is_authenticated and user.is_superuser

    @staticmethod
    def can_access_admin(user) -> bool:
        return user.is_authenticated and (user.is_staff or user.is_superuser)