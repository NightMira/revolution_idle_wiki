from rest_framework.views import APIView
from rest_framework.response import Response
from apps.wiki.services.tree import TreeService

class TreeAPIView(APIView):
    def get(self, request):
        data = TreeService.get_tree(user=request.user)
        return Response(data)