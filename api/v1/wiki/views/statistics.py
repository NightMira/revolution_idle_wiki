from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Count, Avg, Q, Sum
from django.utils import timezone
from datetime import timedelta
from apps.wiki.models import GuideNode, Orbit, Category, Achievement, UserProgress, UserAchievement, UserFavorite, Theme
from apps.common.models import Icon
from apps.social.models import ProfilePost
from django.contrib.auth import get_user_model

User = get_user_model()

class WikiStatisticsView(APIView):
    def get(self, request):
        now = timezone.now()
        week_ago = now - timedelta(days=7)
        month_ago = now - timedelta(days=30)

        # Основная статистика
        total_nodes = GuideNode.objects.count()
        published_nodes = GuideNode.objects.filter(is_published=True).count()
        total_orbits = Orbit.objects.count()
        total_categories = Category.objects.count()
        total_icons = Icon.objects.count()
        total_achievements = Achievement.objects.count()
        total_themes = Theme.objects.count()
        total_users = User.objects.count()

        # Статистика по нодам
        nodes_by_orbit = Orbit.objects.annotate(node_count=Count('nodes')).values('name', 'node_count')
        nodes_by_category = Category.objects.annotate(node_count=Count('nodes')).values('name', 'node_count')

        # Прогресс пользователей
        total_published = GuideNode.objects.filter(is_published=True).count()
        user_progress = UserProgress.objects.values('user').annotate(
            completed=Count('node', filter=Q(node__is_published=True))
        )
        
        avg_completed = user_progress.aggregate(avg=Avg('completed'))['avg'] or 0
        avg_percent = round((avg_completed / total_published) * 100, 1) if total_published else 0

        # Пользователи, прошедшие всё дерево
        completed_all = user_progress.filter(completed=total_published).count()

        # Распределение прогресса
        progress_distribution = {
            "0-25%": user_progress.filter(completed__lte=total_published*0.25).count(),
            "25-50%": user_progress.filter(completed__gt=total_published*0.25, completed__lte=total_published*0.5).count(),
            "50-75%": user_progress.filter(completed__gt=total_published*0.5, completed__lte=total_published*0.75).count(),
            "75-100%": user_progress.filter(completed__gt=total_published*0.75).count(),
        }

        # Активность
        new_users_week = User.objects.filter(created_at__gte=week_ago).count()
        new_users_month = User.objects.filter(created_at__gte=month_ago).count()
        active_users_week = UserProgress.objects.filter(completed_at__gte=week_ago).values('user').distinct().count()
        
        # Достижения
        achievements_unlocked = UserAchievement.objects.count()
        achievements_by_type = Achievement.objects.annotate(
            unlock_count=Count('userachievement')
        ).values('type', 'name', 'unlock_count')

        # Социальная активность
        total_posts = ProfilePost.objects.count()
        posts_week = ProfilePost.objects.filter(created_at__gte=week_ago).count()
        
        # Избранное
        total_favorites = UserFavorite.objects.count()
        most_favorited = GuideNode.objects.annotate(
            fav_count=Count('favorites')
        ).order_by('-fav_count')[:5].values('title', 'fav_count')

        # Последние изменения
        last_updated_node = GuideNode.objects.order_by('-updated_at').first()
        last_updated_achievement = Achievement.objects.order_by('-id').first()  # упрощённо

        return Response({
            # Основные числа
            "nodes": total_nodes,
            "published_nodes": published_nodes,
            "orbits": total_orbits,
            "categories": total_categories,
            "icons": total_icons,
            "achievements": total_achievements,
            "themes": total_themes,
            "users": total_users,

            # Прогресс
            "avg_progress_percent": avg_percent,
            "completed_all_users": completed_all,
            "progress_distribution": progress_distribution,

            # Активность
            "new_users_week": new_users_week,
            "new_users_month": new_users_month,
            "active_users_week": active_users_week,
            "total_posts": total_posts,
            "posts_week": posts_week,
            "total_favorites": total_favorites,

            # Топы
            "nodes_by_orbit": list(nodes_by_orbit),
            "nodes_by_category": list(nodes_by_category),
            "most_favorited": list(most_favorited),
            "achievements_by_type": list(achievements_by_type),

            # Последние изменения
            "last_updated_node": last_updated_node.title if last_updated_node else None,
            "last_updated_at": last_updated_node.updated_at if last_updated_node else None,
        })