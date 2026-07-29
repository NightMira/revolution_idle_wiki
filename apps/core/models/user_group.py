from django.db import models
from django.utils.translation import gettext_lazy as _


class UserGroup(models.Model):

    name = models.CharField(
        max_length=25,
        unique=True,
        verbose_name=_("Название"),
    )

    color = models.CharField(
        max_length=20,
        default="#ffffff",
        verbose_name=_("Цвет"),
    )

    icon = models.ForeignKey(
        "common.Icon",
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="user_groups",
        verbose_name=_("Иконка"),
    )

    class Meta:
        ordering = ["name"]
        verbose_name = _("Группа пользователей")
        verbose_name_plural = _("Группы пользователей")

    def __str__(self):
        return self.name