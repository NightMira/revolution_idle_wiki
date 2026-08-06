from django.urls import path

from .views.upload import ImageUploadView
from .views.icons import IconListView

urlpatterns = [
    path("upload/image/", ImageUploadView.as_view(), name="api-upload-image"),
    path("icons/", IconListView.as_view(), name="api-icon-list"),
]