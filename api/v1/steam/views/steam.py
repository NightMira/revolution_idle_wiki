from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from apps.core.services.steam import SteamService, SteamApiError
from api.v1.steam.serializers.steam import (
    SteamConnectionSerializer,
    SteamProfileSerializer,
    SteamAchievementsResponseSerializer,
    SteamGameSerializer,
    SteamLevelSerializer,
)


def _require_steam(user):
    if not user.steam_id:
        return Response(
            {"detail": "Steam account is not connected."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    return None


class SteamConnectionView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        data = {
            "connected": bool(user.steam_id),
            "steam_id": user.steam_id,
            "username": user.steam_username,
            "avatar": user.steam_avatar,
            "profile_url": user.steam_profile_url,
            "last_sync": user.last_steam_sync,
        }
        return Response(SteamConnectionSerializer(data).data)


class SteamUnlinkView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request):
        user = request.user
        user.steam_id = None
        user.steam_username = None
        user.steam_avatar = None
        user.steam_profile_url = None
        user.last_steam_sync = None
        user.save(
            update_fields=[
                "steam_id",
                "steam_username",
                "steam_avatar",
                "steam_profile_url",
                "last_steam_sync",
            ]
        )
        SteamAchievement.objects.filter(user=user).delete()
        return Response({"success": True})


class SteamProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        err = _require_steam(request.user)
        if err:
            return err

        user = request.user
        try:
            level = SteamService.get_steam_level(user.steam_id)
        except SteamApiError:
            level = None

        data = {
            "steam_id": user.steam_id,
            "username": user.steam_username,
            "avatar": user.steam_avatar,
            "profile_url": user.steam_profile_url,
            "level": level,
        }
        return Response(SteamProfileSerializer(data).data)


class SteamAchievementsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        err = _require_steam(request.user)
        if err:
            return err

        payload = SteamService.get_user_data(request.user)
        return Response(
            {
                "achievements": payload["achievements"],
                "game": {"app_id": SteamService.APP_ID},
            }
        )


class SteamRefreshView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        err = _require_steam(request.user)
        if err:
            return err

        try:
            result = SteamService.sync_user(request.user)
        except SteamApiError as exc:
            return Response(
                {"detail": str(exc)},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        achievements = [
            {
                "api_name": a["api_name"],
                "name": a["display_name"],
                "description": a["description"],
                "achieved": a["achieved"],
                "unlock_time": (
                    a["unlock_time"].isoformat()
                    if a.get("unlock_time")
                    else None
                ),
                "icon": a["icon_url"],
                "icon_gray": a["icon_gray_url"],
            }
            for a in result["achievements"]
        ]

        profile = result["profile"]
        return Response(
            {
                "profile": {
                    "avatar": profile.get("avatarfull") or profile.get("avatar"),
                    "username": profile.get("personaname"),
                    "profile_url": profile.get("profileurl"),
                    "steam_id": request.user.steam_id,
                },
                "achievements": achievements,
            }
        )


class SteamGamesView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        err = _require_steam(request.user)
        if err:
            return err

        try:
            response = SteamService.get_owned_games(request.user.steam_id)
        except SteamApiError as exc:
            return Response(
                {"detail": str(exc)},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        games = response.get("games", [])
        return Response(SteamGameSerializer(games, many=True).data)


class SteamRecentGamesView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        err = _require_steam(request.user)
        if err:
            return err

        try:
            response = SteamService.get_recently_played_games(
                request.user.steam_id
            )
        except SteamApiError as exc:
            return Response(
                {"detail": str(exc)},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        games = response.get("games", [])
        return Response(SteamGameSerializer(games, many=True).data)


class SteamLevelView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        err = _require_steam(request.user)
        if err:
            return err

        try:
            level = SteamService.get_steam_level(request.user.steam_id)
        except SteamApiError as exc:
            return Response(
                {"detail": str(exc)},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        return Response(SteamLevelSerializer({"level": level}).data)