# apps/core/models/permissions.py

from django.db import models
from django.utils.translation import gettext_lazy as _


class Permission(models.Model):
    key = models.CharField(
        max_length=100,
        unique=True,
        db_index=True,
        verbose_name=_("Ключ права"),
    )
    name = models.CharField(
        max_length=150,
        verbose_name=_("Название"),
    )
    description = models.TextField(
        blank=True,
        verbose_name=_("Описание"),
    )

    class Meta:
        ordering = ["key"]
        verbose_name = _("Право")
        verbose_name_plural = _("Права")

    def __str__(self):
        return f"{self.name} ({self.key})"


class UserGroupPermission(models.Model):
    group = models.ForeignKey(
        "core.UserGroup",
        on_delete=models.CASCADE,
        related_name="permission_links",
        verbose_name=_("Группа"),
    )
    permission = models.ForeignKey(
        "core.Permission",
        on_delete=models.CASCADE,
        related_name="group_links",
        verbose_name=_("Право"),
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["group", "permission"],
                name="unique_user_group_permission",
            ),
        ]
        ordering = ["group_id", "permission__key"]
        verbose_name = _("Право группы")
        verbose_name_plural = _("Права групп")

    def __str__(self):
        return f"{self.group} — {self.permission}"