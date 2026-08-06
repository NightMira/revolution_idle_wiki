# api/v1/wiki/views/nodes.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAdminUser
from django.shortcuts import get_object_or_404
from apps.wiki.models import GuideNode
from apps.wiki.services.nodes import NodeService
from api.v1.wiki.serializers.nodes import NodeSerializer, NodeCreateSerializer, NodeListSerializer

class NodeAPIView(APIView):
    def get(self, request, slug):
        """Получить ноду по slug."""
        node = NodeService.get_node(slug)
        serializer = NodeSerializer(node)
        return Response(serializer.data)

class NodeCreateView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request):
        serializer = NodeCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        node = NodeService.create_node(**serializer.validated_data)
        return Response(NodeSerializer(node).data, status=status.HTTP_201_CREATED)

class NodeUpdateView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, identifier):
        # identifier может быть числом (pk) или строкой (slug)
        try:
            pk = int(identifier)
            node = get_object_or_404(GuideNode, pk=pk)
        except ValueError:
            node = get_object_or_404(GuideNode, slug=identifier)
        node = NodeService.update_node(node, request.data)
        return Response(NodeSerializer(node).data)


class NodeDeleteView(APIView):
    permission_classes = [IsAdminUser]

    def delete(self, request, identifier):
        try:
            pk = int(identifier)
            node = get_object_or_404(GuideNode, pk=pk)
        except ValueError:
            node = get_object_or_404(GuideNode, slug=identifier)
        try:
            NodeService.delete_node(node)
        except ValueError as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(status=status.HTTP_204_NO_CONTENT)

class NodeListView(APIView):
    def get(self, request):
        nodes = GuideNode.objects.all()
        serializer = NodeListSerializer(nodes, many=True)
        return Response(serializer.data)