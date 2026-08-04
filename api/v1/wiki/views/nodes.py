# api/v1/wiki/views/nodes.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from apps.wiki.models import GuideNode
from apps.wiki.services.nodes import NodeService
from api.v1.wiki.serializers.node import GuideNodeSerializer

class NodeAPIView(APIView):
    def get(self, request, slug):
        """Получить ноду по slug."""
        node = NodeService.get_node(slug)
        serializer = GuideNodeSerializer(node)
        return Response(serializer.data)

    def patch(self, request, slug):
        """Частичное обновление ноды (только для админов или автора)."""
        node = get_object_or_404(GuideNode, slug=slug)
        if not (request.user.is_staff or request.user == node.author):
            return Response({"detail": "Forbidden"}, status=status.HTTP_403_FORBIDDEN)
        serializer = GuideNodeSerializer(node, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, slug):
        """Удалить ноду (только для админов или автора)."""
        node = get_object_or_404(GuideNode, slug=slug)
        if not (request.user.is_staff or request.user == node.author):
            return Response({"detail": "Forbidden"}, status=status.HTTP_403_FORBIDDEN)
        NodeService.delete(node)
        return Response(status=status.HTTP_204_NO_CONTENT)