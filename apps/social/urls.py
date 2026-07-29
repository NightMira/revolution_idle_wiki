from django.urls import path
from django.contrib.auth.views import LoginView, LogoutView
from . import views

urlpatterns = [
    path('', views.home, name='home'),

	path("register/", views.register_view, name="register"),
    path("login/", views.login_view, name="login"),
    path("logout/", views.logout_view, name="logout"),
	
    path('node/<slug:slug>/', views.node_detail, name='node_detail'),
    path('orbit/<int:pk>/', views.orbit_detail, name='orbit_detail'),
    
    # path("news/", views.news_view, name="news"),
    # path("store/", views.store_view, name="store"),
    # path("users/", views.settings_view, name="settings"),
    path("@<str:username>/", views.profile_view, name="user_profile"),
    path('@<str:username>/settings', views.settings_view, name='user_settings'),
    path('@<str:username>/achievements', views.achievements_view, name='user_achievements'),
    path('@<str:username>/tickets', views.tickets_view, name='user_tickets'),
	
]