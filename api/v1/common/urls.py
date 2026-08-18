from django.urls import path

from .views.upload import ImageUploadView
from .views.icons import IconDetailView, IconListCreateView

urlpatterns = [
    path("upload/image/", ImageUploadView.as_view(), name="api-upload-image"),
    path("icons/", IconListCreateView.as_view(), name="api-icon-list"),
	path("icons/<int:pk>/", IconDetailView.as_view(), name="api-icon-detail"),
]