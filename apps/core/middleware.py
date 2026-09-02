import threading
from datetime import timedelta
from django.utils import timezone
from apps.core.models import CustomUser
from apps.core.services.online import OnlineService
from apps.core.services.steam import SteamService

class OnlineActivityMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.user.is_authenticated:
            OnlineService.update_activity(request.user)
        response = self.get_response(request)
        return response

class SteamSyncMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.user.is_authenticated and request.user.steam_id:
            # Проверяем, когда была последняя синхронизация
            sync_interval = timedelta(hours=1)   # можно вынести в settings
            now = timezone.now()
            if (
                request.user.last_steam_sync is None or
                now - request.user.last_steam_sync > sync_interval
            ):
                # Запускаем синхронизацию в фоновом потоке, чтобы не блокировать ответ
                thread = threading.Thread(
                    target=SteamService.sync_user,
                    args=(request.user,),
                    daemon=True
                )
                thread.start()
                # Обновляем время последней синхронизации сразу, чтобы не запускать повторно
                CustomUser.objects.filter(pk=request.user.pk).update(last_steam_sync=now)

        response = self.get_response(request)
        return response