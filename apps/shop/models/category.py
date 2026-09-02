from django.db import models
from django.utils.translation import gettext_lazy as _

class ShopCategory(models.Model):
    ITEM_TYPE_CHOICES = [
        ('avatar_frame', 'Рамка аватара'),
        ('group', 'Группа пользователя'),
        ('theme', 'Тема'),
        ('profile_background', 'Фон мини-профиля'),
    ]

    name = models.CharField(max_length=100, unique=True, verbose_name=_("Название"))
    slug = models.SlugField(unique=True)
    item_type = models.CharField(max_length=30, choices=ITEM_TYPE_CHOICES, verbose_name=_("Тип предметов"))
    order = models.PositiveIntegerField(default=0, verbose_name=_("Порядок"))
    icon = models.ForeignKey(
        'common.Icon',
        null=True, blank=True,
        on_delete=models.SET_NULL,
        related_name='shop_categories',
        verbose_name=_("Иконка")
    )

    class Meta:
        ordering = ['order']
        verbose_name = _("Категория магазина")
        verbose_name_plural = _("Категории магазина")

    def __str__(self):
        return self.name