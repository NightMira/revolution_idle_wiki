from django.db import models
from django.utils.text import slugify
from django.utils.translation import gettext_lazy as _

class Category(models.Model):
    name = models.CharField(max_length=100, verbose_name=_("Название категории"))
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)

    class Meta:
        verbose_name = _("Категория")
        verbose_name_plural = _("Категории")

    def __str__(self):
        return self.name

class Orbit(models.Model):
    name = models.CharField(max_length=100, verbose_name=_("Название орбиты"))
    order = models.PositiveIntegerField(unique=True, verbose_name=_("Порядок"))
    description = models.TextField(blank=True, verbose_name=_("Описание"))

    class Meta:
        ordering = ['order']
        verbose_name = _("Орбита")
        verbose_name_plural = _("Орбиты")

    def __str__(self):
        return self.name

class Icon(models.Model):
    name = models.CharField(max_length=100, verbose_name=_("Название иконки"))
    svg_code = models.TextField(blank=True, verbose_name=_("SVG код иконки"))

    class Meta:
        verbose_name = _("Иконка")
        verbose_name_plural = _("Иконки")

    def __str__(self):
        return self.name

class GuideNode(models.Model):
    STATUS_CHOICES = [
        ('locked', _('Заблокировано')),
        ('available', _('Доступно')),
        ('current', _('Текущее')),
        ('completed', _('Завершено')),
    ]

    title = models.CharField(max_length=200, verbose_name=_("Название"))
    slug = models.SlugField(unique=True, verbose_name=_("Slug"))
    category = models.ForeignKey(
        'Category', 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        verbose_name=_("Категория")
    )
    parent = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='children')
    orbit = models.ForeignKey(Orbit, on_delete=models.CASCADE, related_name='nodes')
    order = models.PositiveIntegerField(default=0)
    
    icon = models.ForeignKey(Icon, on_delete=models.SET_NULL, null=True, blank=True)
    short_description = models.TextField(blank=True, verbose_name=_("Краткое описание"))
    status = models.CharField(
        max_length=20, 
        choices=STATUS_CHOICES, 
        default='locked', 
        verbose_name=_("Статус")
    )
    
    # Полный гайд в отдельном HTML-файле
    full_guide = models.FileField(
        upload_to='guides/full/', 
        blank=True, 
        null=True, 
        verbose_name=_("Файл полного гайда (HTML)")
    )
    
    is_published = models.BooleanField(default=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['orbit__order', 'order']
        verbose_name = _("Нода")
        verbose_name_plural = _("Ноды")

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title