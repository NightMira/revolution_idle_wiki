from django.db import models
from django.utils.translation import gettext_lazy as _

class UserGroup(models.Model):
    name = models.CharField(max_length=25, unique=True, verbose_name=_("Название"))
    color = models.CharField(max_length=20, default="#ffffff", verbose_name=_("Цвет"))
    gradient_colors = models.CharField(max_length=200, blank=True, null=True, verbose_name=_("Цвета градиента"))
    animation_duration = models.FloatField(default=3.0, verbose_name=_("Длительность анимации (сек)"))
    icon = models.ForeignKey(
        "common.Icon",
        on_delete=models.SET_NULL,
        blank=True, null=True,
        related_name="user_groups",
        verbose_name=_("Иконка"),
    )
    permissions = models.JSONField(default=list, blank=True, verbose_name=_("Права группы"))

    class Meta:
        ordering = ["name"]
        verbose_name = _("Группа пользователей")
        verbose_name_plural = _("Группы пользователей")

    def __str__(self):
        return self.name

    @property
    def css_gradient(self):
        colors = [self.color]
        if self.gradient_colors:
            colors.extend([c.strip() for c in self.gradient_colors.split(',') if c.strip()])
        if len(colors) == 1:
            return colors[0]
        return f"linear-gradient(90deg, {', '.join(colors)})"

    @property
    def has_gradient(self):
        return bool(self.gradient_colors and any(c.strip() for c in self.gradient_colors.split(',')))