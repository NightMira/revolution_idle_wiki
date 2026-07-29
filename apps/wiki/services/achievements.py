from apps.wiki.models import Achievement, UserAchievement, UserProgress

class AchievementService:
    @staticmethod
    def check_condition(achievement, user):
        if achievement.condition_type == "NODE_COMPLETE_COUNT":
            count = UserProgress.objects.filter(user=user).count()
            return count >= achievement.condition_value
        # другие типы условий...
        return False

    @staticmethod
    def check_user(user):
        """Проверяет и выдаёт все доступные пользователю достижения."""
        unlocked = []
        for achievement in Achievement.objects.all():
            if not UserAchievement.objects.filter(user=user, achievement=achievement).exists():
                if AchievementService.check_condition(achievement, user):
                    UserAchievement.objects.create(user=user, achievement=achievement)
                    unlocked.append(achievement)
        return unlocked

    @staticmethod
    def unlock(user, achievement):
        return UserAchievement.objects.get_or_create(user=user, achievement=achievement)

    @staticmethod
    def progress(user):
        """Возвращает словарь достижений с прогрессом."""
        all_achievements = Achievement.objects.all()
        unlocked_ids = set(
            UserAchievement.objects.filter(user=user).values_list("achievement_id", flat=True)
        )
        result = []
        for achievement in all_achievements:
            achievement.unlocked = achievement.id in unlocked_ids
            result.append(achievement)
        return result

    @staticmethod
    def has(user, achievement):
        return UserAchievement.objects.filter(user=user, achievement=achievement).exists()

    @staticmethod
    def remove(user, achievement):
        """Удаляет запись о получении достижения (если была)."""
        UserAchievement.objects.filter(user=user, achievement=achievement).delete()