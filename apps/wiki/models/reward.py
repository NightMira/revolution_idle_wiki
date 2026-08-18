from django.db import models
from apps.wiki.models import GuideNode, Category, Achievement
from apps.core.models import UserGroup

class NodeReward(models.Model):
    """Награда за завершение конкретной ноды или категории."""
    REWARD_TYPE_CHOICES = [
        ('achievement', 'Достижение'),
        ('group', 'Группа'),
        ('theme', 'Тема'),
    ]

    reward_type = models.CharField(max_length=20, choices=REWARD_TYPE_CHOICES)
    # Для связи с нодой (если награда за конкретную ноду)
    node = models.ForeignKey(GuideNode, null=True, blank=True, on_delete=models.CASCADE, related_name='rewards')
    # Для связи с категорией (если награда за завершение всей категории)
    category = models.ForeignKey(Category, null=True, blank=True, on_delete=models.CASCADE, related_name='rewards')

    # Сама награда: ссылка на достижение/группу/тему
    achievement = models.ForeignKey(Achievement, null=True, blank=True, on_delete=models.SET_NULL)
    group = models.ForeignKey(UserGroup, null=True, blank=True, on_delete=models.SET_NULL)
    theme = models.ForeignKey('wiki.Theme', null=True, blank=True, on_delete=models.SET_NULL)

    class Meta:
        verbose_name = "Награда ноды"
        verbose_name_plural = "Награды нод"

    def __str__(self):
        return f"Reward for {self.node or self.category}: {self.reward_type}"