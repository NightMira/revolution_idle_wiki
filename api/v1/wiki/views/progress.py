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
        """Проверить, завершена ли нода текущим пользователем.
        Всегда возвращает 200 и {"completed": true/false}. 
        Если завершена, дополнительно включает данные прогресса."""
        node = get_object_or_404(GuideNode, slug=slug, is_published=True)
        progress = UserProgress.objects.filter(user=request.user, node=node).first()
        if progress:
            serializer = UserProgressSerializer(progress)
            data = serializer.data
            data['completed'] = True
            return Response(data)
        return Response({"completed": False}, status=status.HTTP_200_OK)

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