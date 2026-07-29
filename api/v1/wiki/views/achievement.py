from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from apps.wiki.models import Achievement
from apps.wiki.services.achievements import AchievementService
from api.v1.wiki.serializers.achievement import AchievementSerializer

class AchievementListView(APIView):
    def get(self, request):
        """Список всех достижений с отметкой unlocked для текущего пользователя."""
        achievements = Achievement.objects.all()
        serializer = AchievementSerializer(achievements, many=True, context={'user': request.user})
        return Response(serializer.data)

class AchievementUnlockView(APIView):
    def post(self, request):
        """Ручная разблокировка достижения (если разрешено)."""
        slug = request.data.get('slug')
        achievement = get_object_or_404(Achievement, slug=slug)
        if AchievementService.has(request.user, achievement):
            return Response({"detail": "Already unlocked"}, status=status.HTTP_400_BAD_REQUEST)
        # Здесь можно добавить проверку условий, если хотим ручную выдачу только при выполнении
        if not AchievementService.check_condition(achievement, request.user):
            return Response({"detail": "Condition not met"}, status=status.HTTP_400_BAD_REQUEST)
        AchievementService.unlock(request.user, achievement)
        return Response({"detail": "Achievement unlocked"}, status=status.HTTP_201_CREATED)

class AchievementRemoveView(APIView):
    def delete(self, request, slug):
        """Удалить достижение у пользователя (для отладки или модераторов)."""
        achievement = get_object_or_404(Achievement, slug=slug)
        AchievementService.remove(request.user, achievement)
        return Response(status=status.HTTP_204_NO_CONTENT)