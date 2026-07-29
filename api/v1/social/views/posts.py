from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from apps.social.services.posts import ProfilePostService
from api.v1.social.serializers.posts import ProfilePostSerializer

class ProfilePostListCreateView(APIView):
    def get(self, request, username):
        """Список постов на стене пользователя."""
        posts = ProfilePostService.list_posts(username)
        serializer = ProfilePostSerializer(posts, many=True)
        return Response(serializer.data)

    def post(self, request):
        """Создание поста (на своей стене)."""
        content = request.data.get('content')
        if not content:
            return Response({"detail": "Content is required"}, status=status.HTTP_400_BAD_REQUEST)
        post = ProfilePostService.create_post(request.user, content)
        serializer = ProfilePostSerializer(post)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class ProfilePostDetailView(APIView):
    def get(self, request, pk):
        post = ProfilePostService.get_post(pk)
        serializer = ProfilePostSerializer(post)
        return Response(serializer.data)

    def put(self, request, pk):
        post = ProfilePostService.get_post(pk)
        if not ProfilePostService.can_modify(request.user, post):
            return Response({"detail": "Forbidden"}, status=status.HTTP_403_FORBIDDEN)
        content = request.data.get('content')
        if not content:
            return Response({"detail": "Content is required"}, status=status.HTTP_400_BAD_REQUEST)
        post = ProfilePostService.update_post(post, content)
        serializer = ProfilePostSerializer(post)
        return Response(serializer.data)

    def delete(self, request, pk):
        post = ProfilePostService.get_post(pk)
        if not ProfilePostService.can_modify(request.user, post):
            return Response({"detail": "Forbidden"}, status=status.HTTP_403_FORBIDDEN)
        ProfilePostService.delete_post(post)
        return Response(status=status.HTTP_204_NO_CONTENT)