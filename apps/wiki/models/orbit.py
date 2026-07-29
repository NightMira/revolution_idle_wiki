from django.db import models
from django.utils.translation import gettext_lazy as _

class Orbit(models.Model):
    name = models.CharField(max_length=100, verbose_name=_("Название"))
    order = models.PositiveIntegerField(unique=True)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["order"]
        verbose_name = _("Орбита")
        verbose_name_plural = _("Орбиты")

    def __str__(self):
        return self.name