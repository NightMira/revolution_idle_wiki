from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from apps.core.models import CustomUser
from api.v1.core.serializers.users import ProfileSerializer, UserSerializer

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