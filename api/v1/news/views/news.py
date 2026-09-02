from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAdminUser, IsAuthenticatedOrReadOnly
from django.shortcuts import get_object_or_404
from apps.news.models import NewsCategory, NewsPost
from api.v1.news.serializers.news import NewsCategorySerializer, NewsPostSerializer

class NewsCategoryListCreateView(APIView):
    permission_classes = [IsAdminUser]  # только админ создаёт, читать могут все

    def get(self, request):
        categories = NewsCategory.objects.all()
        serializer = NewsCategorySerializer(categories, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = NewsCategorySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class NewsCategoryDetailView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, pk):
        category = get_object_or_404(NewsCategory, pk=pk)
        serializer = NewsCategorySerializer(category, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        category = get_object_or_404(NewsCategory, pk=pk)
        category.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

class NewsPostListCreateView(APIView):
    permission_classes = [IsAuthenticatedOrReadOnly]  # читать могут все, писать только админ/модератор

    def get(self, request):
        queryset = NewsPost.objects.all()
        if not request.user.is_staff:
            queryset = queryset.filter(is_published=True)

        category_slug = request.query_params.get('category')
        if category_slug:
            queryset = queryset.filter(category__slug=category_slug)

        search = request.query_params.get('search')
        if search:
            queryset = queryset.filter(title__icontains=search)

        serializer = NewsPostSerializer(queryset, many=True)
        return Response(serializer.data)

    def post(self, request):
        if not request.user.is_staff:
            return Response({"detail": "Недостаточно прав"}, status=status.HTTP_403_FORBIDDEN)

        data = request.data.copy()
        # Если тип авторства 'user', подставляем текущего пользователя
        if data.get('author_type') == 'user':
            data['author_user'] = request.user.id
            data['author_name'] = request.user.username
        else:
            data['author_user'] = None
            data['author_name'] = data.get('author_name', 'Revolution Idle Wiki')

        serializer = NewsPostSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class NewsPostDetailView(APIView):
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get(self, request, pk):
        post = get_object_or_404(NewsPost, pk=pk)
        if not post.is_published and not request.user.is_staff:
            return Response({"detail": "Не найдено"}, status=status.HTTP_404_NOT_FOUND)
        serializer = NewsPostSerializer(post)
        return Response(serializer.data)

    def patch(self, request, pk):
        post = get_object_or_404(NewsPost, pk=pk)
        if not request.user.is_staff:
            return Response({"detail": "Недостаточно прав"}, status=status.HTTP_403_FORBIDDEN)
        data = request.data.copy()
        if data.get('author_type') == 'user':
            data['author_user'] = request.user.id
            data['author_name'] = request.user.username
        serializer = NewsPostSerializer(post, data=data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        post = get_object_or_404(NewsPost, pk=pk)
        if not request.user.is_staff:
            return Response({"detail": "Недостаточно прав"}, status=status.HTTP_403_FORBIDDEN)
        post.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)