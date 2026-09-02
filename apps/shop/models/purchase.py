from django.db import models
from django.conf import settings
from apps.shop.models.product import ShopProduct

class Purchase(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='purchases')
    product = models.ForeignKey(ShopProduct, on_delete=models.CASCADE, related_name='purchases')
    price = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)
    refunded = models.BooleanField(default=False)
    refunded_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = "Покупка"
        verbose_name_plural = "Покупки"

    def __str__(self):
        return f"{self.user} – {self.product}"