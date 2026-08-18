from django.db import models
from django.conf import settings

class InventoryItem(models.Model):
    ITEM_TYPE_CHOICES = [
        ('theme', 'Тема'),
        ('group', 'Группа'),
        ('avatar_frame', 'Рамка аватара'),
        ('profile_background', 'Фон профиля'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='inventory_items'
    )
    item_type = models.CharField(max_length=30, choices=ITEM_TYPE_CHOICES)
    item_id = models.PositiveIntegerField()
    acquired_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'item_type', 'item_id')
        verbose_name = "Предмет инвентаря"
        verbose_name_plural = "Предметы инвентаря"

    def __str__(self):
        return f"{self.user} - {self.item_type}:{self.item_id}"