from turtle import color

from django.db import models
from django.utils.text import slugify
from unidecode import unidecode
from apps.common.models import Icon

class Category(models.Model):
    name = models.CharField(max_length=100, verbose_name="Название")
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)
    icon = models.ForeignKey(Icon, null=True, blank=True, on_delete=models.SET_NULL)
    color = models.CharField(max_length=20, default="#8a2be2", verbose_name="Цвет категории")
    class Meta:
        verbose_name = "Категория"
        verbose_name_plural = "Категории"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(unidecode(self.name))
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name