from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from apps.wiki.models import GuideNode
from apps.wiki.services.nodes import NodeService
from api.v1.wiki.serializers.nodes import NodeSerializer, NodeCreateSerializer

class NodeListView(APIView):
    def get(self, request):
        nodes = GuideNode.objects.select_related(
            "orbit", "category", "icon", "parent"
        ).all()
        serializer = NodeSerializer(nodes, many=True)
        return Response(serializer.data)

class NodeDetailView(APIView):
    def get(self, request, pk):
        node = get_object_or_404(GuideNode, pk=pk)
        serializer = NodeSerializer(node)
        return Response(serializer.data)

    def patch(self, request, pk):
        node = get_object_or_404(GuideNode, pk=pk)
        serializer = NodeSerializer(node, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        node = get_object_or_404(GuideNode, pk=pk)
        try:
            NodeService.delete_node(node)
        except ValueError as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(status=status.HTTP_204_NO_CONTENT)

class NodeCreateView(APIView):
    def post(self, request):
        serializer = NodeCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        node = NodeService.create_node(**serializer.validated_data)
        return Response(NodeSerializer(node).data, status=status.HTTP_201_CREATED)