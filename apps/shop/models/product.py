from django.db import models
from apps.shop.models import ShopCategory
from django.utils.translation import gettext_lazy as _

class ShopProduct(models.Model):
    ITEM_TYPE_CHOICES = [
        ('avatar_frame', 'Рамка аватара'),
        ('group', 'Группа пользователя'),
        ('theme', 'Тема'),
        ('profile_background', 'Фон мини-профиля'),
    ]

    category = models.ForeignKey(
        ShopCategory,
        on_delete=models.CASCADE,
        related_name='products',
        verbose_name=_("Категория")
    )
    item_type = models.CharField(max_length=30, choices=ITEM_TYPE_CHOICES, verbose_name=_("Тип предмета"))
    item_id = models.PositiveIntegerField(verbose_name=_("ID предмета"))
    price = models.PositiveIntegerField(default=0, verbose_name=_("Цена (очки)"))
    is_active = models.BooleanField(default=True, verbose_name=_("Активен"))
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('item_type', 'item_id')
        verbose_name = _("Товар магазина")
        verbose_name_plural = _("Товары магазина")

    def __str__(self):
        return f"{self.get_item_type_display()} #{self.item_id}"

    def get_item(self):
        """Возвращает объект предмета по типу и id."""
        from apps.core.models import UserGroup
        from apps.wiki.models import Theme
        from .avatar_frame import AvatarFrame
        from .profile_background import ProfileBackground

        if self.item_type == 'avatar_frame':
            return AvatarFrame.objects.filter(pk=self.item_id).first()
        elif self.item_type == 'profile_background':
            return ProfileBackground.objects.filter(pk=self.item_id).first()
        elif self.item_type == 'group':
            return UserGroup.objects.filter(pk=self.item_id).first()
        elif self.item_type == 'theme':
            return Theme.objects.filter(pk=self.item_id).first()
        return None