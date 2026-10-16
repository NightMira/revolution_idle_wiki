from django.urls import path
from .views.steam import (
	SteamConnectionView, 
	SteamUnlinkView, 
	SteamProfileView, 
	SteamAchievementsView, 
	SteamRefreshView, 
	SteamRecentGamesView, 
	SteamLevelView,
	SteamGamesView
	)

urlpatterns = [
    path("connection/", SteamConnectionView.as_view(), name="steam-connection"),
    path("unlink/", SteamUnlinkView.as_view(), name="steam-unlink"),
    path("profile/", SteamProfileView.as_view(), name="steam-profile"),
    path("achievements/", SteamAchievementsView.as_view(), name="steam-achievements"),
    path("refresh/", SteamRefreshView.as_view(), name="steam-refresh"),
    path("games/", SteamGamesView.as_view(), name="steam-games"),
    path("games/recent/", SteamRecentGamesView.as_view(), name="steam-recent-games"),
    path("level/", SteamLevelView.as_view(), name="steam-level"),
]