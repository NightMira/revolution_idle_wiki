from django.db import transaction
from apps.wiki.models import UserProgress, GuideNode, NodeReward, Achievement, UserAchievement
from apps.core.models import InventoryItem
from .stage import StageService

class ProgressService:
    @staticmethod
    def complete(user, node):
        progress, created = UserProgress.objects.get_or_create(user=user, node=node)
        if created:
            # Проверяем награды за конкретную ноду
            node_rewards = NodeReward.objects.filter(node=node)
            for reward in node_rewards:
                ProgressService._apply_reward(user, reward)

            # Проверяем, завершена ли категория ноды
            if node.category:
                if StageService.is_category_completed(user, node.category):
                    category_rewards = NodeReward.objects.filter(category=node.category)
                    for reward in category_rewards:
                        ProgressService._apply_reward(user, reward)
        return progress

    @staticmethod
    def _apply_reward(user, reward):
        if reward.reward_type == 'achievement' and reward.achievement:
            UserAchievement.objects.get_or_create(user=user, achievement=reward.achievement)
        elif reward.reward_type == 'group' and reward.group:
            user.group = reward.group
            user.save(update_fields=['group'])
        elif reward.reward_type == 'theme' and reward.theme:
            inventory, _ = InventoryItem.objects.get_or_create(user=user)
            inventory.themes.add(reward.theme)

    @staticmethod
    def undo(user, node):
        UserProgress.objects.filter(user=user, node=node).delete()

    @staticmethod
    def get_progress(user):
        completed_nodes = GuideNode.objects.filter(progress__user=user, is_published=True)
        total_nodes = GuideNode.objects.filter(is_published=True).count()
        return {
            "completed_nodes": completed_nodes,
            "total_nodes": total_nodes,
            "percent": round(completed_nodes.count() / total_nodes * 100, 1) if total_nodes else 0,
        }

    @staticmethod
    def get_percent(user):
        data = ProgressService.get_progress(user)
        return data["percent"]