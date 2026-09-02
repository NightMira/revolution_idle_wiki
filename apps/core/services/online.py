from datetime import timedelta

from django.utils import timezone

from apps.core.models import CustomUser


class OnlineService:

    ONLINE_TIMEOUT = 300
    RECENT_TIMEOUT = 3600

    @staticmethod
    def update_activity(user):

        if not user.is_authenticated:
            return

        now = timezone.now()

        CustomUser.objects.filter(
            pk=user.pk
        ).update(
            last_seen=now,
            is_online=True,
        )

        user.last_seen = now
        user.is_online = True

    @staticmethod
    def mark_offline(user):

        if not user.is_authenticated:
            return

        CustomUser.objects.filter(
            pk=user.pk
        ).update(
            is_online=False
        )

        user.is_online = False

    @staticmethod
    def get_status(user):

        if not user.last_seen:
            return "offline"

        delta = (
            timezone.now() - user.last_seen
        ).total_seconds()

        if delta <= OnlineService.ONLINE_TIMEOUT:
            return "online"

        if delta <= OnlineService.RECENT_TIMEOUT:
            return "recent"

        return "offline"

    @staticmethod
    def get_online_users():

        threshold = (
            timezone.now()
            - timedelta(
                seconds=OnlineService.ONLINE_TIMEOUT
            )
        )

        return CustomUser.objects.filter(
            last_seen__gte=threshold
        )

    @staticmethod
    def get_online_count():

        return OnlineService.get_online_users().count()