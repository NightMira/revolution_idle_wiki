from django.db import models
from django.conf import settings

class UserProgress(models.Model):
	user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="progress")
	node = models.ForeignKey("GuideNode", on_delete=models.CASCADE, related_name="progress")
	completed_at = models.DateTimeField(auto_now_add=True)

	class Meta:
		unique_together = ("user", "node")