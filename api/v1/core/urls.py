from django.urls import path
from .views.users import UserProfileView, CurrentUserView

urlpatterns = [
    path("users/<str:username>/", UserProfileView.as_view(), name="api-user-profile"),
    path("auth/me/", CurrentUserView.as_view(), name="api-current-user"),
]