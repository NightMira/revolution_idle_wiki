from django.urls import path
from . import views

urlpatterns = [
	path("login/", views.login_view, name="login"),
	path("logout/", views.logout_view, name="logout"),
	path("register/", views.register_view, name="register"),
	
	path("@<str:username>/", views.profile_view, name="user_profile"),
	path("@<str:username>/settings/", views.settings_view, name="user_settings"),
	path("@<str:username>/achievements/", views.achievements_view, name="user_achievements"),
	path("@<str:username>/tickets/", views.tickets_view, name="user_tickets"),
]