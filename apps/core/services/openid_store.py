from datetime import datetime, timedelta, timezone as dt_timezone

from django.db import IntegrityError, transaction

from openid.association import Association
from openid.store.interface import OpenIDStore

from apps.core.models.openid import (
    OpenIDAssociation,
    OpenIDNonce,
)


class DjangoOpenIDStore(OpenIDStore):

    def storeAssociation(self, server_url, association):
        issued = datetime.fromtimestamp(
            association.issued,
            tz=dt_timezone.utc,
        )

        OpenIDAssociation.objects.update_or_create(
            handle=association.handle,
            defaults={
                "server_url": server_url,
                "secret": association.secret,
                "issued": issued,
                "lifetime": association.lifetime,
                "assoc_type": association.assoc_type,
            },
        )

    def getAssociation(self, server_url, handle=None):
        queryset = OpenIDAssociation.objects.filter(
            server_url=server_url,
        )

        if handle is not None:
            queryset = queryset.filter(
                handle=handle,
            )

        association_record = (
            queryset
            .order_by("-issued")
            .first()
        )

        if association_record is None:
            return None

        expires_at = (
            association_record.issued
            + timedelta(
                seconds=association_record.lifetime
            )
        )

        if datetime.now(dt_timezone.utc) >= expires_at:
            association_record.delete()
            return None

        return Association(
            association_record.handle,
            bytes(association_record.secret),
            int(association_record.issued.timestamp()),
            association_record.lifetime,
            association_record.assoc_type,
        )

    def removeAssociation(self, server_url, handle):
        deleted, _ = OpenIDAssociation.objects.filter(
            server_url=server_url,
            handle=handle,
        ).delete()

        return deleted > 0

    def useNonce(self, server_url, timestamp, salt):
        nonce_time = datetime.fromtimestamp(
            timestamp,
            tz=dt_timezone.utc,
        )

        now = datetime.now(dt_timezone.utc)

        # Не принимаем nonce старше 6 часов.
        if abs(
            (now - nonce_time).total_seconds()
        ) > 6 * 60 * 60:
            return False

        try:
            with transaction.atomic():
                OpenIDNonce.objects.create(
                    server_url=server_url,
                    timestamp=nonce_time,
                    salt=salt,
                )

            return True

        except IntegrityError:
            # Такой nonce уже использовался.
            return False

    def cleanupAssociations(self):
        now = datetime.now(dt_timezone.utc)

        for association in OpenIDAssociation.objects.all():
            expires_at = (
                association.issued
                + timedelta(
                    seconds=association.lifetime
                )
            )

            if expires_at <= now:
                association.delete()

    def cleanupNonces(self, max_age=6 * 60 * 60):
        threshold = (
            datetime.now(dt_timezone.utc)
            - timedelta(seconds=max_age)
        )

        OpenIDNonce.objects.filter(
            timestamp__lt=threshold,
        ).delete()