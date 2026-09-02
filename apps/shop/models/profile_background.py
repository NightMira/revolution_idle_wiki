from django.db import models
from django.utils.translation import gettext_lazy as _

class ProfileBackground(models.Model):
    name = models.CharField(max_length=100, unique=True, verbose_name=_("Название"))
    slug = models.SlugField(unique=True)
    image = models.ImageField(upload_to='shop/profile_backgrounds/', blank=True, null=True, verbose_name=_("Изображение фона"))
    css_class = models.CharField(max_length=100, blank=True, default='', verbose_name=_("CSS класс"))
    is_active = models.BooleanField(default=True, verbose_name=_("Активен"))

    class Meta:
        verbose_name = _("Фон мини-профиля")
        verbose_name_plural = _("Фоны мини-профиля")

    def __str__(self):
        return self.name