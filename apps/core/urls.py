from django.urls import path
from . import views

urlpatterns = [
	path("login/", views.login_view, name="login"),
	path("logout/", views.logout_view, name="logout"),
	path("register/", views.register_view, name="register"),

	path("users/", views.users_page, name="users_list"),
	
	path("@<str:username>/", views.profile_view, name="user_profile"),
	path("@<str:username>/settings/", views.settings_view, name="user_settings"),
	path("@<str:username>/achievements/", views.achievements_view, name="user_achievements"),
	path("@<str:username>/tickets/", views.tickets_view, name="user_tickets"),

	path(
        "steam/",
        views.steam_connection,
        name="api_steam_connection",
    ),

    path(
        "steam/profile/",
        views.steam_profile,
        name="api_steam_profile",
    ),

    path(
        "steam/achievements/",
        views.steam_achievements,
        name="api_steam_achievements",
    ),

    path(
        "steam/refresh/",
        views.steam_refresh,
        name="api_steam_refresh",
    ),

    path(
        "steam/games/",
        views.steam_games,
        name="api_steam_games",
    ),

    path(
        "steam/level/",
        views.steam_level,
        name="api_steam_level",
    ),

    path(
        "steam/link/",
        views.steam_unlink,
        name="api_steam_unlink",
    ),
]