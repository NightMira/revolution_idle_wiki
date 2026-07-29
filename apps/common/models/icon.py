from django.db import models
from django.utils.translation import gettext_lazy as _

class Icon(models.Model):
    name = models.CharField(max_length=100, verbose_name=_("Название иконки"))
    svg_code = models.TextField(blank=True, verbose_name=_("SVG код иконки"))

    class Meta:
        verbose_name = _("Иконка")
        verbose_name_plural = _("Иконки")

    def __str__(self):
        return self.name