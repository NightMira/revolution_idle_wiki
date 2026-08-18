from rest_framework import serializers
from apps.core.models import InventoryItem

class InventoryItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = InventoryItem
        fields = ['id', 'user', 'item_type', 'item_id', 'acquired_at']
        read_only_fields = ['id', 'acquired_at']