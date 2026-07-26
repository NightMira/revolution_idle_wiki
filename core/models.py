from os import name

from django.contrib.auth.models import AbstractUser
from django.db import models
from django.db.models.aggregates import Sum
from wiki.models import UserAchievement, UserFavorite
from wiki.utils import calculate_level
from django.utils.translation import gettext_lazy as _

class UserGroup(models.Model):
    name = models.TextField(max_length=25, default="Participant", verbose_name=_("Название группы"))
    color = models.CharField(
        max_length=7,
        default="#ffffff",
        verbose_name=_("Цвет"),
    )

    icon = models.ForeignKey(
        "wiki.Icon",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )

    class Meta:
        ordering = ["name"]
        verbose_name = _("Группа пользователей")
        verbose_name_plural = _("Группы пользователей")
        
    def __str__(self):
            return self.name


class CustomUser(AbstractUser):
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)
    group = models.ForeignKey(UserGroup, on_delete=models.SET_NULL, blank=True, null=True)
    steam_id = models.CharField(max_length=100, blank=True, null=True)
    discord_id = models.CharField(max_length=100, blank=True, null=True)
    google_id = models.CharField(max_length=100, blank=True, null=True)
    apple_id = models.CharField(max_length=100, blank=True, null=True)
    is_banned = models.BooleanField(default=False, verbose_name=_("Заблокирован"))

    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Дата создания"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("Дата обновления"))

    class Meta:
        verbose_name = _("Пользователь")
        verbose_name_plural = _("Пользователи")

    def has_steam(self):
        if(self.steam_id):
            return True
        return False

    def has_discord(self):
        if(self.discord_id):
            return True
        return False

    def has_google(self):
        if(self.google_id):
            return True
        return False

    def has_apple(self):
        if(self.apple_id):
            return True
        return False

    def get_group(self):
        if self.is_banned:
            return _("Заблокирован")
        if self.group:
            return self.group
        if self.is_superuser:
            return _("Администратор")
        if self.is_staff:
            return _("Модератор")
        return _("Пользователь")

    def get_group_color(self):
        if self.is_banned:
            return "#FF0000"  # Красный цвет для заблокированных пользователей
        if self.group and self.group.color:
            return self.group.color
        if self.is_superuser:
            return "#FFD700"  # Золотой цвет для администраторов
        if self.is_staff:
            return "#1E90FF"  # Синий цвет для модераторов
        return "#808080"  # Серый цвет для обычных пользователей

    def get_group_icon(self):
        if self.is_banned:
            return "❌"  # Иконка для заблокированных пользователей
        if self.group and self.group.icon:
            return self.group.icon
        if self.is_superuser:
            return "⭐"  # Иконка для администраторов
        if self.is_staff:
            return "✔"  # Иконка для модераторов
        return ""  # Иконка для обычных пользователей

    def get_favorites_count(self):
        return UserFavorite.objects.filter(user=self).count()

    def get_stage(self):
        # Здесь можно реализовать логику определения текущего этапа пользователя
        # Например, на основе количества очков, достижений и т.д.
        # Для примера вернем "Начальный этап"
        return _("Начальный этап")

    def get_points(self):
        return UserAchievement.objects.filter(
            user=self
        ).aggregate(
            total=Sum(
                "achievement__points"
            )
        )["total"] or 0

    def get_level(self):
        return calculate_level(
            self.get_points()
        )

    def is_admin(self):
        if(self.is_superuser):
            return True
        return False

    def is_moder(self):
        if(self.is_staff or self.is_superuser):
            return True
        return False
 
    def __str__(self):
        return self.username