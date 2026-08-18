from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAdminUser, IsAuthenticated
from django.shortcuts import get_object_or_404
from apps.core.models import InventoryItem
from django.contrib.auth import get_user_model
from api.v1.core.serializers.inventory import InventoryItemSerializer

User = get_user_model()

class UserInventoryView(APIView):
    permission_classes = [IsAdminUser]  # только администратор

    def get(self, request, username):
        """Получить инвентарь конкретного пользователя (только админ)."""
        user = get_object_or_404(User, username=username)
        items = InventoryItem.objects.filter(user=user)
        serializer = InventoryItemSerializer(items, many=True)
        return Response(serializer.data)

    def post(self, request, username):
        """Добавить предмет в инвентарь пользователя (только админ)."""
        user = get_object_or_404(User, username=username)
        item_type = request.data.get('item_type')
        item_id = request.data.get('item_id')
        if not item_type or item_id is None:
            return Response({"detail": "item_type and item_id are required"}, status=status.HTTP_400_BAD_REQUEST)

        # Проверка на дубликат
        if InventoryItem.objects.filter(user=user, item_type=item_type, item_id=item_id).exists():
            return Response({"detail": "Item already in inventory"}, status=status.HTTP_400_BAD_REQUEST)

        item = InventoryItem.objects.create(user=user, item_type=item_type, item_id=item_id)
        serializer = InventoryItemSerializer(item)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class UserInventoryDetailView(APIView):
    permission_classes = [IsAdminUser]

    def delete(self, request, username, item_type, item_id):
        """Удалить предмет из инвентаря пользователя (только админ)."""
        user = get_object_or_404(User, username=username)
        item = get_object_or_404(InventoryItem, user=user, item_type=item_type, item_id=item_id)
        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class MyInventoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Получить собственный инвентарь."""
        items = InventoryItem.objects.filter(user=request.user)
        serializer = InventoryItemSerializer(items, many=True)
        return Response(serializer.data)

    def post(self, request):
        """Добавить предмет себе (может использоваться для тестов или наград)."""
        item_type = request.data.get('item_type')
        item_id = request.data.get('item_id')
        if not item_type or item_id is None:
            return Response({"detail": "item_type and item_id are required"}, status=status.HTTP_400_BAD_REQUEST)

        if InventoryItem.objects.filter(user=request.user, item_type=item_type, item_id=item_id).exists():
            return Response({"detail": "Item already in inventory"}, status=status.HTTP_400_BAD_REQUEST)

        item = InventoryItem.objects.create(user=request.user, item_type=item_type, item_id=item_id)
        serializer = InventoryItemSerializer(item)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def delete(self, request, item_type, item_id):
        """Удалить предмет из своего инвентаря."""
        item = get_object_or_404(InventoryItem, user=request.user, item_type=item_type, item_id=item_id)
        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)