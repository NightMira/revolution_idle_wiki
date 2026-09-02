from django.db import models
from django.conf import settings

class SteamAchievement(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="steam_achievements",
    )

    api_name = models.CharField(
        max_length=200
    )

    display_name = models.CharField(
        max_length=300,
        blank=True,
    )

    description = models.TextField(
        blank=True
    )

    achieved = models.BooleanField(
        default=False
    )

    unlock_time = models.DateTimeField(
        null=True,
        blank=True,
    )

    icon_url = models.URLField(
        blank=True
    )

    icon_gray_url = models.URLField(
        blank=True
    )

    synced_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "api_name"],
                name="unique_user_steam_achievement",
            )
        ]