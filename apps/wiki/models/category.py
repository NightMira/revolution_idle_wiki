from django.db import models
from django.utils.translation import gettext_lazy as _

class Category(models.Model):
	name = models.CharField(max_length=100, verbose_name=_("Название"))
	slug = models.SlugField(unique=True)
	description = models.TextField(blank=True)

	class Meta:
		verbose_name = _("Категория")
		verbose_name_plural = _("Категории")

	def __str__(self):
		return self.name