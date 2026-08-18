from django.db.models import Count, Q
from apps.wiki.models import GuideNode, UserProgress, Category

class StageService:
    @staticmethod
    def get_current_stage(user):
        """Возвращает имя последней начатой категории.
        Категория считается начатой, если в ней есть хотя бы один прогресс.
        Если ни одна категория не начата, возвращает имя первой орбиты (или "Start").
        """
        categories = Category.objects.order_by('id')
        if not categories.exists():
            return "Start"

        # Получаем все завершённые пользователем ноды
        completed_nodes = UserProgress.objects.filter(user=user).values_list('node_id', flat=True)
        if not completed_nodes:
            return categories.first().name

        last_started_category = None
        for cat in categories:
            # Проверяем, есть ли хоть один прогресс в этой категории
            has_progress = UserProgress.objects.filter(
                user=user,
                node__category=cat
            ).exists()
            if has_progress:
                last_started_category = cat.name
            else:
                # Если дошли до категории без прогресса – значит предыдущая была последней начатой
                break

        return last_started_category or categories.first().name

    @staticmethod
    def is_category_completed(user, category):
        """Проверяет, завершены ли все опубликованные ноды в категории."""
        total_nodes = GuideNode.objects.filter(category=category, is_published=True).count()
        if total_nodes == 0:
            return False
        completed_count = UserProgress.objects.filter(user=user, node__category=category, node__is_published=True).count()
        return completed_count >= total_nodes