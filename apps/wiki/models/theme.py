from django.db import models
from django.utils.text import slugify
from unidecode import unidecode

class Theme(models.Model):
    THEME_SOURCE_CHOICES = [
        ('default', 'Стандартная'),
        ('achievement', 'За достижение'),
        ('shop', 'Из магазина'),
        ('event', 'Ивент / Конкурс'),
        ('unique', 'Уникальная'),
    ]

    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)
    source = models.CharField(max_length=20, choices=THEME_SOURCE_CHOICES, default='default')
    unlock_node = models.ForeignKey(
        'GuideNode', null=True, blank=True, on_delete=models.SET_NULL, related_name='unlock_themes'
    )
    unlock_achievement = models.ForeignKey(
        'Achievement', null=True, blank=True, on_delete=models.SET_NULL, related_name='unlock_themes'
    )
    price = models.PositiveIntegerField(default=0, help_text="Цена в очках/монетах")
    is_default = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    is_premium = models.BooleanField(default=False)
    css_variables = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['source', 'name']
        verbose_name = "Тема"
        verbose_name_plural = "Темы"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(unidecode(self.name))
        if self.is_default:
            Theme.objects.filter(is_default=True).update(is_default=False)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name