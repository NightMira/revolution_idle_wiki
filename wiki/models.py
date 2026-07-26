from django.db import models
from django.utils.text import slugify
from django.utils.translation import gettext_lazy as _
from django.conf import settings

class UserProgress(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='progress')
    node = models.ForeignKey('GuideNode', on_delete=models.CASCADE, related_name='user_progress')
    completed_at = models.DateTimeField(auto_now_add=True)
    # notes = models.TextField(blank=True, verbose_name=_("Заметки"))

    class Meta:
        unique_together = ('user', 'node')
        verbose_name = _("Прогресс пользователя")
        verbose_name_plural = _("Прогресс пользователей")

    def __str__(self):
        return f"{self.user} — {self.node}"


class UserFavorite(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='favorites')
    node = models.ForeignKey('GuideNode', on_delete=models.CASCADE, related_name='favorited_by')
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'node')
        verbose_name = _("Избранное")
        verbose_name_plural = _("Избранное")

    def __str__(self):
        return f"{self.user} — {self.node}"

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

class Achievement(models.Model):
    TYPE_CHOICES = [
        ('game_normal', 'Игровое обычное'),
        ('game_secret', 'Игровое секретное'),
        ('site', 'Сайтовое'),
    ]

    name = models.CharField(max_length=150, verbose_name=_("Название достижения"))
    slug = models.SlugField(unique=True, verbose_name=_("Slug"))
    description = models.TextField(verbose_name=_("Описание"))
    icon = models.ForeignKey('Icon', on_delete=models.SET_NULL, null=True, blank=True)
    type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='game_normal')
    points = models.PositiveIntegerField(default=0, verbose_name=_("Очки"))
    is_hidden = models.BooleanField(default=False, verbose_name=_("Скрытое"))

    class Meta:
        verbose_name = _("Достижение")
        verbose_name_plural = _("Достижения")
        ordering = ['type', 'name']

    def __str__(self):
        return f"[{self.get_type_display()}] {self.name}"

class UserAchievement(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    achievement = models.ForeignKey(Achievement, on_delete=models.CASCADE)
    unlocked_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'achievement')
        verbose_name = _("Достижение пользователя")
        verbose_name_plural = _("Достижения пользователей")

class GuideNode(models.Model):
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

class ProfilePost(models.Model):
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile_posts")
    content = models.TextField(default="", blank=True, verbose_name=_("Текст"))

    target_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="wall_posts"
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.author.username