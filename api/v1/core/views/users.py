from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.permissions import IsAuthenticated
from api.v1.core.serializers.users import ProfileUpdateSerializer, UserSerializer
from django.shortcuts import get_object_or_404
from apps.core.models import CustomUser
from api.v1.core.serializers.users import ProfileSerializer, UserSerializer, UserListSerializer

class MeView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

    def patch(self, request):
        serializer = ProfileUpdateSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        # Возвращаем обновлённого пользователя
        return Response(UserSerializer(request.user).data)

class UserProfileView(APIView):
    def get(self, request, username):
        profile_user = get_object_or_404(CustomUser, username=username)
        serializer = ProfileSerializer(profile_user, context={'request': request})
        return Response(serializer.data)

class CurrentUserView(APIView):
    def get(self, request):
        if not request.user.is_authenticated:
            return Response(status=status.HTTP_401_UNAUTHORIZED)
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

class UserListView(APIView):
    """Получение списка пользователей с фильтрацией."""
    def get(self, request):
        queryset = CustomUser.objects.all()
        search = request.query_params.get('search')
        if search:
            queryset = queryset.filter(username__icontains=search)

        group_id = request.query_params.get('group')
        if group_id:
            queryset = queryset.filter(group_id=group_id)

        serializer = UserListSerializer(queryset, many=True)
        return Response(serializer.data)