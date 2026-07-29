from django.urls import path
from .views.upload import ImageUploadView

urlpatterns = [
    path("upload/image/", ImageUploadView.as_view(), name="api-upload-image"),
]