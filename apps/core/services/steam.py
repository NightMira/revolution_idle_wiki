# apps/core/services/steam.py

from datetime import datetime, timezone
from urllib.parse import urlencode

import requests

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import transaction

from apps.core.models import CustomUser, SteamAchievement


class SteamApiError(Exception):
    pass


class SteamService:
    BASE_URL = "https://api.steampowered.com"

    APP_ID = getattr(settings, "STEAM_APP_ID", None)
    API_KEY = getattr(settings, "STEAM_API_KEY", "")

    TIMEOUT = 15

    @classmethod
    def _request(cls, interface, method, version=1, params=None):
        if not cls.API_KEY:
            raise SteamApiError("Steam API key is not configured.")

        params = dict(params or {})
        params["key"] = cls.API_KEY
        params["format"] = "json"

        url = (
            f"{cls.BASE_URL}/"
            f"{interface}/"
            f"{method}/"
            f"v{version}/"
        )

        try:
            response = requests.get(
                url,
                params=params,
                timeout=cls.TIMEOUT,
            )
            response.raise_for_status()
        except requests.RequestException as exc:
            raise SteamApiError(
                f"Steam API request failed: {exc}"
            ) from exc

        try:
            return response.json()
        except ValueError as exc:
            raise SteamApiError(
                "Steam API returned invalid JSON."
            ) from exc

    # ---------------------------------------------------------
    # Player
    # ---------------------------------------------------------

    @classmethod
    def get_player_summary(cls, steam_id):
        data = cls._request(
            "ISteamUser",
            "GetPlayerSummaries",
            2,
            {
                "steamids": steam_id,
            },
        )

        players = data.get("response", {}).get("players", [])

        if not players:
            raise SteamApiError(
                "Steam profile is unavailable or private."
            )

        return players[0]

    # ---------------------------------------------------------
    # Achievements
    # ---------------------------------------------------------

    @classmethod
    def get_player_achievements(
        cls,
        steam_id,
        app_id=None,
        language="russian",
    ):
        app_id = app_id or cls.APP_ID

        if not app_id:
            raise SteamApiError(
                "STEAM_APP_ID is not configured."
            )

        data = cls._request(
            "ISteamUserStats",
            "GetPlayerAchievements",
            1,
            {
                "steamid": steam_id,
                "appid": app_id,
                "l": language,
            },
        )

        response = data.get("playerstats", {})

        return response

    @classmethod
    def get_game_schema(
        cls,
        app_id=None,
        language="russian",
    ):
        app_id = app_id or cls.APP_ID

        if not app_id:
            raise SteamApiError(
                "STEAM_APP_ID is not configured."
            )

        data = cls._request(
            "ISteamUserStats",
            "GetSchemaForGame",
            2,
            {
                "appid": app_id,
                "l": language,
            },
        )

        return data.get("game", {})

    # ---------------------------------------------------------
    # Games
    # ---------------------------------------------------------

    @classmethod
    def get_owned_games(cls, steam_id):
        data = cls._request(
            "IPlayerService",
            "GetOwnedGames",
            1,
            {
                "steamid": steam_id,
                "include_appinfo": "true",
                "include_played_free_games": "true",
            },
        )

        return data.get("response", {})

    @classmethod
    def get_recently_played_games(cls, steam_id):
        data = cls._request(
            "IPlayerService",
            "GetRecentlyPlayedGames",
            1,
            {
                "steamid": steam_id,
            },
        )

        return data.get("response", {})

    # ---------------------------------------------------------
    # Steam level
    # ---------------------------------------------------------

    @classmethod
    def get_steam_level(cls, steam_id):
        data = cls._request(
            "IPlayerService",
            "GetSteamLevel",
            1,
            {
                "steamid": steam_id,
            },
        )

        return data.get("response", {}).get("player_level", 0)

    # ---------------------------------------------------------
    # Synchronization
    # ---------------------------------------------------------

    @classmethod
    @transaction.atomic
    def sync_user(cls, user: CustomUser):
        if not user.steam_id:
            raise SteamApiError(
                "Steam account is not connected."
            )

        steam_id = user.steam_id

        profile = cls.get_player_summary(steam_id)

        try:
            stats = cls.get_player_achievements(
                steam_id
            )
        except SteamApiError:
            stats = {}

        schema = cls.get_game_schema()

        schema_achievements = {
            item["name"]: item
            for item in schema.get("availableGameStats", {})
            .get("achievements", [])
        }

        player_achievements = {
            item["apiname"]: item
            for item in stats.get("achievements", [])
        }

        achievements = []

        for api_name, achievement in schema_achievements.items():
            player = player_achievements.get(api_name, {})

            achieved = bool(player.get("achieved", 0))

            unlock_time = None

            if achieved and player.get("unlocktime"):
                unlock_time = datetime.fromtimestamp(
                    int(player["unlocktime"]),
                    tz=timezone.utc,
                )

            achievements.append(
                {
                    "api_name": api_name,
                    "display_name": (
                        achievement.get("displayName")
                        or api_name
                    ),
                    "description": (
                        achievement.get("description")
                        or ""
                    ),
                    "achieved": achieved,
                    "unlock_time": unlock_time,
                    "icon_url": (
                        achievement.get("icon")
                        or ""
                    ),
                    "icon_gray_url": (
                        achievement.get("icongray")
                        or ""
                    ),
                }
            )

        for achievement in achievements:
            SteamAchievement.objects.update_or_create(
                user=user,
                api_name=achievement["api_name"],
                defaults={
                    "display_name": achievement["display_name"],
                    "description": achievement["description"],
                    "achieved": achievement["achieved"],
                    "unlock_time": achievement["unlock_time"],
                    "icon_url": achievement["icon_url"],
                    "icon_gray_url": achievement["icon_gray_url"],
                },
            )

        user.steam_username = profile.get(
            "personaname",
            user.steam_username or "",
        )

        user.steam_avatar = profile.get(
            "avatarfull",
            user.steam_avatar or "",
        )

        user.steam_profile_url = profile.get(
            "profileurl",
            user.steam_profile_url or "",
        )

        user.last_steam_sync = datetime.now(
            timezone.utc
        )

        user.save(
            update_fields=[
                "steam_username",
                "steam_avatar",
                "steam_profile_url",
                "last_steam_sync",
            ]
        )

        return {
            "profile": profile,
            "achievements": achievements,
        }

    # ---------------------------------------------------------
    # Public representation
    # ---------------------------------------------------------

    @classmethod
    def get_user_data(cls, user):
        achievements = SteamAchievement.objects.filter(
            user=user
        ).order_by(
            "-achieved",
            "display_name",
        )

        return {
            "connected": bool(user.steam_id),

            "profile": (
                {
                    "steam_id": user.steam_id,
                    "username": user.steam_username,
                    "avatar": user.steam_avatar,
                    "profile_url": user.steam_profile_url,
                    "last_sync": (
                        user.last_steam_sync.isoformat()
                        if user.last_steam_sync
                        else None
                    ),
                }
                if user.steam_id
                else None
            ),

            "achievements": [
                {
                    "api_name": achievement.api_name,
                    "name": achievement.display_name,
                    "description": achievement.description,
                    "achieved": achievement.achieved,
                    "unlock_time": (
                        achievement.unlock_time.isoformat()
                        if achievement.unlock_time
                        else None
                    ),
                    "icon": achievement.icon_url,
                    "icon_gray": achievement.icon_gray_url,
                }
                for achievement in achievements
            ],
        }