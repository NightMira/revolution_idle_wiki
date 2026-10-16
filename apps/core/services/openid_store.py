from datetime import datetime, timezone as dt_timezone

from openid.store.interface import OpenIDStore
from openid.store import nonce
from openid.association import Association

from apps.core.models import OpenIDAssociation, OpenIDNonce


def _to_dt(ts: int) -> datetime:
    return datetime.fromtimestamp(int(ts), tz=dt_timezone.utc)


def _to_ts(value) -> int:
    if isinstance(value, datetime):
        return int(value.timestamp())
    return int(value)


class DjangoOpenIDStore(OpenIDStore):

    def storeAssociation(self, server_url, association):
        OpenIDAssociation.objects.update_or_create(
            server_url=server_url,
            handle=association.handle,
            defaults={
                "secret": association.secret,
                "issued": _to_dt(association.issued),
                "lifetime": association.lifetime,
                "assoc_type": association.assoc_type,
            },
        )

    def getAssociation(self, server_url, handle=None):
        qs = OpenIDAssociation.objects.filter(server_url=server_url)
        if handle:
            qs = qs.filter(handle=handle)

        associations = []
        for row in qs.order_by("-issued"):
            assoc = Association(
                handle=row.handle,
                secret=bytes(row.secret) if row.secret is not None else b"",
                issued=_to_ts(row.issued),
                lifetime=row.lifetime,
                assoc_type=row.assoc_type,
            )
            if assoc.getExpiresIn() > 0:
                associations.append(assoc)
            else:
                row.delete()

        if not associations:
            return None

        associations.sort(key=lambda a: a.issued, reverse=True)
        return associations[0]

    def removeAssociation(self, server_url, handle):
        deleted, _ = OpenIDAssociation.objects.filter(
            server_url=server_url,
            handle=handle,
        ).delete()
        return bool(deleted)

    def useNonce(self, server_url, timestamp, salt):
        now = int(datetime.now(dt_timezone.utc).timestamp())
        if abs(int(timestamp) - now) > nonce.SKEW:
            return False

        _, created = OpenIDNonce.objects.get_or_create(
            server_url=server_url,
            timestamp=_to_dt(timestamp),
            salt=salt,
        )
        return created