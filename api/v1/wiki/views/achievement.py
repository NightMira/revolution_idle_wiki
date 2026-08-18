from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from apps.wiki.models import Achievement
from api.v1.wiki.serializers.achievement import AchievementSerializer

class AchievementListCreateView(APIView):
    def get(self, request):
        achievements = Achievement.objects.all()
        serializer = AchievementSerializer(achievements, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = AchievementSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class AchievementDetailView(APIView):
    def get(self, request, pk):
        achievement = get_object_or_404(Achievement, pk=pk)
        serializer = AchievementSerializer(achievement)
        return Response(serializer.data)

    def patch(self, request, pk):
        achievement = get_object_or_404(Achievement, pk=pk)
        serializer = AchievementSerializer(achievement, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        achievement = get_object_or_404(Achievement, pk=pk)
        achievement.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)