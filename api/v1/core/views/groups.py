from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from apps.core.models import UserGroup
from api.v1.core.serializers.groups import UserGroupSerializer
from apps.core.services.permissions import PermissionsService

class UserGroupsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        groups = PermissionsService.get_all_user_groups(request.user)
        serializer = UserGroupSerializer(groups, many=True)
        return Response(serializer.data)

class UserGroupListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        groups = UserGroup.objects.all()
        serializer = UserGroupSerializer(groups, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = UserGroupSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class UserGroupDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        group = get_object_or_404(UserGroup, pk=pk)
        serializer = UserGroupSerializer(group)
        return Response(serializer.data)

    def patch(self, request, pk):
        group = get_object_or_404(UserGroup, pk=pk)
        serializer = UserGroupSerializer(group, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        group = get_object_or_404(UserGroup, pk=pk)
        group.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)