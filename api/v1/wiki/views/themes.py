from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from apps.wiki.models import Theme
from api.v1.wiki.serializers.theme import ThemeSerializer

class ThemeListCreateView(APIView):
    def get(self, request):
        themes = Theme.objects.all()
        serializer = ThemeSerializer(themes, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = ThemeSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ThemeDetailView(APIView):
    def get(self, request, pk):
        theme = get_object_or_404(Theme, pk=pk)
        serializer = ThemeSerializer(theme)
        return Response(serializer.data)

    def patch(self, request, pk):
        theme = get_object_or_404(Theme, pk=pk)
        serializer = ThemeSerializer(theme, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        theme = get_object_or_404(Theme, pk=pk)
        theme.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)