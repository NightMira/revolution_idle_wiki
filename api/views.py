from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from wiki.models import GuideNode, UserAchievement, Achievement
from .serializers import GuideNodeSerializer, TreeSerializer, UserAchievementSerializer

@api_view(['GET'])
def tree_view(request):
    """Полное дерево для рендеринга карты"""
    nodes = GuideNode.objects.filter(is_published=True)\
        .select_related('orbit', 'parent')\
        .order_by('orbit__order', 'order')
    serializer = TreeSerializer(nodes, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def node_detail_view(request, slug):
    """Детальная информация по ноде"""
    node = get_object_or_404(GuideNode, slug=slug, is_published=True)
    serializer = GuideNodeSerializer(node)
    return Response(serializer.data)

@api_view(['GET'])
def user_achievements(request):
    achievements = UserAchievement.objects.filter(user=request.user)
    serializer = UserAchievementSerializer(achievements, many=True)
    return Response(serializer.data)


@api_view(['POST'])
def unlock_achievement(request):
    slug = request.data.get('slug')
    achievement = get_object_or_404(Achievement, slug=slug)
    
    if UserAchievement.objects.filter(user=request.user, achievement=achievement).exists():
        return Response({"detail": "Already unlocked"}, status=400)
    
    UserAchievement.objects.create(user=request.user, achievement=achievement)
    return Response({"detail": "Achievement unlocked"})


@api_view(['DELETE'])
def remove_achievement(request, slug):
    achievement = get_object_or_404(Achievement, slug=slug)
    deleted, _ = UserAchievement.objects.filter(
        user=request.user, 
        achievement=achievement
    ).delete()
    
    if deleted:
        return Response({"detail": "Achievement removed"})
    return Response({"detail": "Not found"}, status=404)

@api_view(['GET'])
def search_view(request):
    """Поиск по нодам"""
    query = request.query_params.get('q', '')
    if len(query) < 2:
        return Response([])
    
    nodes = GuideNode.objects.filter(
        title__icontains=query, 
        is_published=True
    )[:15]
    
    serializer = TreeSerializer(nodes, many=True)
    return Response(serializer.data)


@api_view(['POST'])
def toggle_favorite(request):
    """Заглушка для избранного"""
    node_id = request.data.get('node_id')
    if not node_id:
        return Response({"error": "node_id required"}, status=status.HTTP_400_BAD_REQUEST)
    
    # TODO: добавить логику пользователя
    return Response({"status": "added", "node_id": node_id})