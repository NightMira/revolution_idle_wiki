from django.urls import path
from .views.posts import ProfilePostListCreateView, ProfilePostDetailView

urlpatterns = [
    path("profile/<str:username>/posts/", ProfilePostListCreateView.as_view(), name="api-profile-posts"),
    path("profile/posts/", ProfilePostListCreateView.as_view(), name="api-profile-post-create"),
    path("profile/posts/<int:pk>/", ProfilePostDetailView.as_view(), name="api-profile-post-detail"),
]