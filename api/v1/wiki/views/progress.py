# api/v1/wiki/views/progress.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from apps.wiki.services.progress import ProgressService
from api.v1.wiki.serializers.progress import UserProgressSerializer
from django.shortcuts import get_object_or_404
from apps.wiki.models import GuideNode, UserProgress

class CompleteNodeAPIView(APIView):
    def get(self, request, slug):
        """Проверить, завершена ли нода текущим пользователем."""
        node = get_object_or_404(GuideNode, slug=slug, is_published=True)
        progress = UserProgress.objects.filter(user=request.user, node=node).first()
        if progress:
            serializer = UserProgressSerializer(progress)
            return Response(serializer.data)
        return Response({"detail": "Not completed"}, status=status.HTTP_404_NOT_FOUND)

    def post(self, request, slug):
        """Отметить ноду как завершённую."""
        node = get_object_or_404(GuideNode, slug=slug, is_published=True)
        progress = ProgressService.complete(request.user, node)
        serializer = UserProgressSerializer(progress)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def delete(self, request, slug):
        """Отменить завершение ноды."""
        node = get_object_or_404(GuideNode, slug=slug)
        ProgressService.undo(request.user, node)
        return Response(status=status.HTTP_204_NO_CONTENT)