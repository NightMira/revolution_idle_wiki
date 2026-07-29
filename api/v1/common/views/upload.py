from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.core.files.storage import default_storage
from uuid import uuid4
import os

class ImageUploadView(APIView):
    def post(self, request):
        image = request.FILES.get("image")
        if not image:
            return Response({"error": "No image"}, status=status.HTTP_400_BAD_REQUEST)
        ext = os.path.splitext(image.name)[1].lower()
        if ext not in [".png", ".jpg", ".jpeg", ".gif", ".webp"]:
            return Response({"error": "Invalid format"}, status=status.HTTP_400_BAD_REQUEST)
        filename = f"posts/{uuid4()}{ext}"
        path = default_storage.save(filename, image)
        return Response({"location": default_storage.url(path)}, status=status.HTTP_201_CREATED)