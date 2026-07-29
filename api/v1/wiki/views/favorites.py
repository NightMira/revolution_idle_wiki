from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from apps.wiki.models import GuideNode
from apps.wiki.services.favorites import FavoriteService
from api.v1.wiki.serializers.node import GuideNodeSerializer

class FavoriteAPIView(APIView):
    def post(self, request, slug):
        node = get_object_or_404(GuideNode, slug=slug, is_published=True)
        FavoriteService.add(request.user, node)
        return Response({"status": "added"}, status=status.HTTP_201_CREATED)

    def delete(self, request, slug):
        node = get_object_or_404(GuideNode, slug=slug)
        FavoriteService.remove(request.user, node)
        return Response(status=status.HTTP_204_NO_CONTENT)

    def get(self, request):
        favorites = FavoriteService.list(request.user)
        nodes = [fav.node for fav in favorites]
        serializer = GuideNodeSerializer(nodes, many=True)
        return Response(serializer.data)