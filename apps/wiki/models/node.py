from django.db import models
from django.conf import settings
from unidecode import unidecode
from django.utils.text import slugify
from django.utils.translation import gettext_lazy as _
from apps.common.models import Icon

class GuideNode(models.Model):
	title = models.CharField(max_length=200, verbose_name=_("Название"))
	slug = models.SlugField(unique=True)
	category = models.ForeignKey(
		"Category", null=True, blank=True, on_delete=models.SET_NULL, related_name="nodes"
	)
	orbit = models.ForeignKey("Orbit", on_delete=models.CASCADE, related_name="nodes")
	parent = models.ForeignKey(
		"self", null=True, blank=True, on_delete=models.SET_NULL, related_name="children"
	)
	order = models.PositiveIntegerField(default=0)
	icon = models.ForeignKey(Icon, null=True, blank=True, on_delete=models.SET_NULL)
	short_description = models.TextField(blank=True)
	full_guide = models.TextField(blank=True)
	author = models.ForeignKey(
		settings.AUTH_USER_MODEL, null=True, blank=True,
		on_delete=models.SET_NULL, related_name="created_nodes"
	)
	is_published = models.BooleanField(default=True)
	is_main = models.BooleanField(default=False, verbose_name="Главная линия")
	created_at = models.DateTimeField(auto_now_add=True)
	updated_at = models.DateTimeField(auto_now=True)

	class Meta:
		ordering = ["orbit__order", "order"]
		verbose_name = _("Нода")
		verbose_name_plural = _("Ноды")

	def save(self, *args, **kwargs):
		if not self.slug:
			self.slug = slugify(unidecode(self.title))
		super().save(*args, **kwargs)

	def __str__(self):
		return self.title