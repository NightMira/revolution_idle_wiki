from django.db import models
from django.utils.text import slugify
from unidecode import unidecode
from apps.common.models import Icon

class Achievement(models.Model):
    TYPE_CHOICES = (
        ("game_normal", "Игровое обычное"),
        ("game_secret", "Игровое секретное"),
        ("site", "Сайтовое"),
    )
    CONDITION_CHOICES = (
        ("NODE_COMPLETE_COUNT", "Завершено нод"),
        ("NODE_COMPLETE_SPECIFIC", "Конкретная нода"),
    )

    name = models.CharField(max_length=150)
    slug = models.SlugField(unique=True)
    description = models.TextField()
    icon = models.ForeignKey(Icon, null=True, blank=True, on_delete=models.SET_NULL)
    type = models.CharField(max_length=20, choices=TYPE_CHOICES, default="game_normal")
    points = models.PositiveIntegerField(default=0)
    condition_type = models.CharField(max_length=30, choices=CONDITION_CHOICES, default="NODE_COMPLETE_COUNT")
    condition_value = models.PositiveIntegerField(default=0)
    is_hidden = models.BooleanField(default=False)

    class Meta:
        ordering = ["type", "name"]
        verbose_name = "Достижение"
        verbose_name_plural = "Достижения"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(unidecode(self.name))
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name