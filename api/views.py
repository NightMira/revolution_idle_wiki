from django.core.files.storage import default_storage
from uuid import uuid4
import os
from django.http import JsonResponse
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from django.contrib.auth.decorators import login_required
from wiki.models import GuideNode, UserAchievement, Achievement, ProfilePost, UserFavorite
from core.models import CustomUser
from .serializers import GuideNodeSerializer, TreeSerializer, UserAchievementSerializer, ProfilePostSerializer

@login_required
@api_view(['POST'])
def upload_image(request):

    image = request.FILES.get("image")

    if image is None:
        return JsonResponse({"error": "No image"}, status=400)

    ext = os.path.splitext(image.name)[1].lower()

    if ext not in [".png", ".jpg", ".jpeg", ".gif", ".webp"]:
        return JsonResponse({"error": "Invalid format"}, status=400)

    filename = f"posts/{uuid4()}{ext}"

    path = default_storage.save(filename, image)

    return JsonResponse({
        "location": default_storage.url(path)
    })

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


@api_view(["POST"])
def toggle_favorite(request):

    node_id = request.data.get("node_id")

    if not node_id:
        return Response(
            {"detail": "node_id required"},
            status=status.HTTP_400_BAD_REQUEST
        )

    node = get_object_or_404(
        GuideNode,
        pk=node_id
    )

    favorite, created = UserFavorite.objects.get_or_create(
        user=request.user,
        node=node
    )

    if not created:
        favorite.delete()

        return Response({
            "status": "removed"
        })

    return Response({
        "status": "added"
    })

@api_view(["GET"])
def profile_posts(request, username):

    profile_user = get_object_or_404(
        CustomUser,
        username=username
    )

    posts = (
        ProfilePost.objects
        .filter(target_user=profile_user)
        .select_related("author")
    )

    serializer = ProfilePostSerializer(
        posts,
        many=True
    )

    return Response(serializer.data)


@api_view(["POST"])
def create_profile_post(request):

    serializer = ProfilePostSerializer(
        data=request.data
    )

    if serializer.is_valid():

        serializer.save(
            author=request.user,
            target_user=request.user
        )

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


@api_view(["GET", "PATCH", "DELETE"])
def profile_post_detail(request, id):
    post = get_object_or_404(ProfilePost, pk=id)

    # Проверяем права доступа для всех методов
    if not (
        request.user == post.author
        or request.user == post.target_user
        or request.user.is_moder()
    ):
        return Response(
            {"detail": "Forbidden"},
            status=status.HTTP_403_FORBIDDEN
        )

    # Обработка GET – возвращаем данные поста для редактора
    if request.method == "GET":
        serializer = ProfilePostSerializer(post)
        return Response(serializer.data)

    # Обработка DELETE
    if request.method == "DELETE":
        post.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    # Обработка PATCH – обновление поста
    serializer = ProfilePostSerializer(
        post,
        data=request.data,
        partial=True
    )

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )