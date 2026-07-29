from rest_framework.views import APIView
from rest_framework.response import Response
from apps.wiki.services.nodes import NodeService
from api.v1.wiki.serializers.node import GuideNodeSerializer

class NodeAPIView(APIView):
    def get(self, request, slug):
        node = NodeService.get_node(slug)
        serializer = GuideNodeSerializer(node)
        return Response(serializer.data)