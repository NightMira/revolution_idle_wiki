from apps.core.models import CustomUser

class UserService:
    @staticmethod
    def ban_user(user: CustomUser):
        user.is_banned = True
        user.save(update_fields=["is_banned"])

    @staticmethod
    def unban_user(user: CustomUser):
        user.is_banned = False
        user.save(update_fields=["is_banned"])

    @staticmethod
    def assign_staff(user: CustomUser):
        user.is_staffed = True
        user.save(update_fields=["is_staffed"])

    @staticmethod
    def assign_group(user: CustomUser, group):
        user.group = group
        user.save(update_fields=["group"])

    @staticmethod
    def update_profile(user: CustomUser, **data):
        """Обновление полей профиля."""
        allowed_fields = {"avatar", "email", "steam_id", "discord_id", "google_id", "apple_id"}
        for field, value in data.items():
            if field in allowed_fields:
                setattr(user, field, value)
        user.save()

    @staticmethod
    def create_user(username, password, email=None):
        """Создание нового пользователя."""
        user = CustomUser.objects.create_user(username=username, password=password, email=email)
        return user

    @staticmethod
    def delete_user(user: CustomUser):
        user.delete()