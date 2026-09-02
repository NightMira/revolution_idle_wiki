from django.db import models
from django.utils.translation import gettext_lazy as _

class AvatarFrame(models.Model):
    name = models.CharField(max_length=100, unique=True, verbose_name=_("Название"))
    slug = models.SlugField(unique=True)
    image = models.ImageField(upload_to='shop/avatar_frames/', blank=True, null=True, verbose_name=_("Изображение рамки"))
    css_class = models.CharField(max_length=100, blank=True, default='', verbose_name=_("CSS класс"))
    is_active = models.BooleanField(default=True, verbose_name=_("Активна"))

    class Meta:
        verbose_name = _("Рамка аватара")
        verbose_name_plural = _("Рамки аватаров")

    def __str__(self):
        return self.name