from django.db import models
from django.conf import settings

class UserFavorite(models.Model):
	user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="favorites")
	node = models.ForeignKey("GuideNode", on_delete=models.CASCADE, related_name="favorites")
	added_at = models.DateTimeField(auto_now_add=True)

	class Meta:
		unique_together = ("user", "node")