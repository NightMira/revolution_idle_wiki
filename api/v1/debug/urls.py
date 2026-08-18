from django.urls import path
from .views.routes import RouteListView

urlpatterns = [
    path('routes/', RouteListView.as_view(), name='api-debug-routes'),
]