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

	path("steam/login/", views.steam_login, name="steam_login"),
	path("steam/callback/", views.steam_callback, name="steam_callback"),
]