from django.urls import path
from . import views

app_name = 'wiki'

urlpatterns = [
    path('', views.home, name='home'),
    path('node/<slug:slug>/', views.node_detail, name='node_detail'),
    path('orbit/<int:pk>/', views.orbit_detail, name='orbit_detail'),
]