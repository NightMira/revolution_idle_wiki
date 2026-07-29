from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils.translation import gettext_lazy as _

class CustomUser(AbstractUser):
    avatar = models.ImageField(upload_to="avatars/", blank=True, null=True, verbose_name=_("Аватар"))
    group = models.ForeignKey(
        "core.UserGroup",
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="users",
        verbose_name=_("Группа"),
    )
    steam_id = models.CharField(max_length=100, blank=True, null=True)
    discord_id = models.CharField(max_length=100, blank=True, null=True)
    google_id = models.CharField(max_length=100, blank=True, null=True)
    apple_id = models.CharField(max_length=100, blank=True, null=True)

    is_banned = models.BooleanField(default=False, verbose_name=_("Заблокирован"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Дата создания"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("Дата обновления"))

    class Meta:
        ordering = ["username"]
        verbose_name = _("Пользователь")
        verbose_name_plural = _("Пользователи")

    def __str__(self):
        return self.username

    # Внешние сервисы
    @property
    def has_steam(self):
        return bool(self.steam_id)

    @property
    def has_discord(self):
        return bool(self.discord_id)

    @property
    def has_google(self):
        return bool(self.google_id)

    @property
    def has_apple(self):
        return bool(self.apple_id)

    # Права
    @property
    def is_admin(self):
        return self.is_superuser

    @property
    def is_moderator(self):
        return self.is_staff or self.is_superuser