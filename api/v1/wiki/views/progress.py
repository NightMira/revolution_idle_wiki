from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from apps.wiki.services.progress import ProgressService
from apps.wiki.services.nodes import NodeService
from api.v1.wiki.serializers.progress import UserProgressSerializer
from django.shortcuts import get_object_or_404
from apps.wiki.models import GuideNode

class CompleteNodeAPIView(APIView):
    def post(self, request, slug):
        node = get_object_or_404(GuideNode, slug=slug, is_published=True)
        progress = ProgressService.complete(request.user, node)
        serializer = UserProgressSerializer(progress)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def delete(self, request, slug):
        node = get_object_or_404(GuideNode, slug=slug)
        ProgressService.undo(request.user, node)
        return Response(status=status.HTTP_204_NO_CONTENT)