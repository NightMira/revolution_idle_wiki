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

    steam_id = models.CharField(
        max_length=100,
        unique=True,
        null=True,
        blank=True,
        db_index=True,
    )
    steam_username = models.CharField(max_length=150, blank=True, null=True)
    steam_avatar = models.URLField(blank=True, null=True)
    steam_profile_url = models.URLField(blank=True, null=True)
    last_steam_sync = models.DateTimeField(null=True, blank=True, verbose_name="Последняя синхронизация Steam")

    discord_id = models.CharField(max_length=100, blank=True, null=True)
    google_id = models.CharField(max_length=100, blank=True, null=True)
    apple_id = models.CharField(max_length=100, blank=True, null=True)

    equipped_frame = models.ForeignKey(
        "shop.AvatarFrame",
        null=True, blank=True,
        on_delete=models.SET_NULL,
        related_name="equipped_by",
    )
    equipped_background = models.ForeignKey(
        "shop.ProfileBackground",
        null=True, blank=True,
        on_delete=models.SET_NULL,
        related_name="equipped_by",
    )
    active_theme = models.ForeignKey(
        "wiki.Theme",
        null=True, blank=True,
        on_delete=models.SET_NULL,
        related_name="users",
    )

    last_seen = models.DateTimeField(null=True, blank=True, verbose_name="Последняя активность")
    is_online = models.BooleanField(default=False, verbose_name="В сети")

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