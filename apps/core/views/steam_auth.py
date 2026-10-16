import re

from django.conf import settings
from django.contrib.auth import login
from django.contrib import messages
from django.shortcuts import redirect
from django.urls import reverse
from django.views.decorators.http import require_GET

from openid.consumer.consumer import Consumer, SUCCESS, CANCEL, FAILURE
from openid.consumer.discover import DiscoveryFailure

from apps.core.models import CustomUser
from apps.core.services.openid_session import OpenIDSession
from apps.core.services.openid_store import DjangoOpenIDStore
from apps.core.services.steam import SteamService, SteamApiError

STEAM_OPENID_ENDPOINT = "https://steamcommunity.com/openid"
STEAM_ID_RE = re.compile(
    r"^https?://steamcommunity\.com/openid/id/(\d+)$"
)


def _build_consumer(request):
    return Consumer(
        OpenIDSession(request.session),
        DjangoOpenIDStore(),
    )


def _realm_and_return_to(request):
    """
    realm  — корень сайта (Steam требует совпадения)
    return_to — callback URL
    """
    realm = getattr(settings, "SITE_URL", None) or request.build_absolute_uri("/")
    if not realm.endswith("/"):
        realm += "/"
    return_to = request.build_absolute_uri(reverse("steam_callback"))
    return realm, return_to


def _extract_steam_id(claimed_id: str) -> str | None:
    if not claimed_id:
        return None
    m = STEAM_ID_RE.match(claimed_id.strip())
    return m.group(1) if m else None


@require_GET
def steam_login(request):
    """
    Старт OpenID:
    - аноним → вход / привязка после callback
    - авторизован → привязка Steam к текущему аккаунту
    """
    next_url = request.GET.get("next") or ""
    if next_url:
        request.session["steam_auth_next"] = next_url

    # откуда пришли: login page vs settings
    request.session["steam_auth_mode"] = (
        "link" if request.user.is_authenticated else "login"
    )

    consumer = _build_consumer(request)
    try:
        auth_request = consumer.begin(STEAM_OPENID_ENDPOINT)
    except DiscoveryFailure:
        messages.error(request, "Не удалось связаться со Steam OpenID.")
        return redirect("login")

    realm, return_to = _realm_and_return_to(request)
    redirect_url = auth_request.redirectURL(realm, return_to)
    return redirect(redirect_url)


@require_GET
def steam_callback(request):
    consumer = _build_consumer(request)
    _, return_to = _realm_and_return_to(request)

    # python3-openid ждёт полный query dict
    query = {
        k: v
        for k, v in request.GET.items()
    }

    info = consumer.complete(query, return_to)

    mode = request.session.pop("steam_auth_mode", "login")
    next_url = request.session.pop("steam_auth_next", None)

    if info.status == CANCEL:
        messages.info(request, "Вход через Steam отменён.")
        return redirect("login" if mode == "login" else "home")

    if info.status == FAILURE:
        messages.error(
            request,
            f"Ошибка Steam OpenID: {info.message or 'unknown'}",
        )
        return redirect("login" if mode == "login" else "home")

    if info.status != SUCCESS:
        messages.error(request, "Неизвестный ответ Steam OpenID.")
        return redirect("login")

    steam_id = _extract_steam_id(info.identity_url or "")
    if not steam_id:
        messages.error(request, "Не удалось получить Steam ID.")
        return redirect("login")

    # --- привязка к текущему пользователю ---
    if mode == "link" and request.user.is_authenticated:
        return _link_steam(request, steam_id, next_url)

    # --- вход ---
    return _login_with_steam(request, steam_id, next_url)


def _link_steam(request, steam_id: str, next_url: str | None):
    other = (
        CustomUser.objects
        .filter(steam_id=steam_id)
        .exclude(pk=request.user.pk)
        .first()
    )
    if other:
        messages.error(
            request,
            "Этот Steam-аккаунт уже привязан к другому пользователю.",
        )
        return redirect(
            "user_settings",
            username=request.user.username,
        )

    user = request.user
    user.steam_id = steam_id
    user.save(update_fields=["steam_id"])

    try:
        SteamService.sync_user(user)
    except SteamApiError:
        # ID уже сохранён — профиль подтянется позже через refresh
        pass

    messages.success(request, "Steam успешно привязан.")
    if next_url:
        return redirect(next_url)
    return redirect("user_settings", username=user.username)


def _login_with_steam(request, steam_id: str, next_url: str | None):
    user = CustomUser.objects.filter(steam_id=steam_id).first()

    if user is None:
        # нет аккаунта с этим Steam — предлагаем зарегистрироваться
        # и привязать позже из настроек
        request.session["pending_steam_id"] = steam_id
        messages.info(
            request,
            "Steam подтверждён. Войдите в существующий аккаунт "
            "или зарегистрируйтесь, затем привяжите Steam в настройках.",
        )
        return redirect("register")

    if user.is_banned:
        messages.error(request, "Аккаунт заблокирован.")
        return redirect("login")

    login(request, user, backend="django.contrib.auth.backends.ModelBackend")

    try:
        SteamService.sync_user(user)
    except SteamApiError:
        pass

    if next_url:
        return redirect(next_url)
    return redirect("user_profile", username=user.username)