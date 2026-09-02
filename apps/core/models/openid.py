from django.db import models
from django.utils import timezone


class OpenIDAssociation(models.Model):
    server_url = models.CharField(
        max_length=500,
        db_index=True,
    )

    handle = models.CharField(
        max_length=255,
        unique=True,
    )

    secret = models.BinaryField()

    issued = models.DateTimeField()

    lifetime = models.PositiveIntegerField()

    assoc_type = models.CharField(
        max_length=100,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        db_table = "core_openid_association"
        indexes = [
            models.Index(fields=["server_url"]),
            models.Index(fields=["handle"]),
        ]

    @property
    def expires_at(self):
        return self.issued + timezone.timedelta(
            seconds=self.lifetime
        )

    @property
    def is_expired(self):
        return timezone.now() >= self.expires_at


class OpenIDNonce(models.Model):
    server_url = models.CharField(
        max_length=500,
        db_index=True,
    )

    timestamp = models.DateTimeField()

    salt = models.CharField(
        max_length=255,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        db_table = "core_openid_nonce"

        constraints = [
            models.UniqueConstraint(
                fields=["server_url", "timestamp", "salt"],
                name="unique_openid_nonce",
            )
        ]

        indexes = [
            models.Index(fields=["server_url", "timestamp"]),
        ]