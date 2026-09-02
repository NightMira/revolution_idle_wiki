from django.db import models
from django.conf import settings
from django.utils.text import slugify
from unidecode import unidecode

class NewsPost(models.Model):
    AUTHOR_TYPE_CHOICES = [
        ('user', 'Пользователь'),
        ('site', 'Сайт'),
    ]

    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    content = models.TextField(blank=True)  # HTML
    author_type = models.CharField(max_length=10, choices=AUTHOR_TYPE_CHOICES, default='site')
    author_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True, blank=True,
        on_delete=models.SET_NULL,
        related_name='news_posts'
    )
    author_name = models.CharField(max_length=150, blank=True, default='Revolution Idle Wiki')
    category = models.ForeignKey(
        'NewsCategory',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='posts'
    )
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = "Новость"
        verbose_name_plural = "Новости"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(unidecode(self.title))
        if self.author_type == 'user' and self.author_user:
            self.author_name = self.author_user.username
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title