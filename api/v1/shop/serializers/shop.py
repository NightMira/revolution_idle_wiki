from rest_framework import serializers
from apps.shop.models import ShopCategory, ShopProduct, Purchase
from apps.core.models import InventoryItem

class ShopCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ShopCategory
        fields = ['id', 'name', 'slug', 'item_type', 'order', 'icon']

class ShopProductSerializer(serializers.ModelSerializer):
    item_details = serializers.SerializerMethodField()

    class Meta:
        model = ShopProduct
        fields = ['id', 'category', 'item_type', 'item_id', 'price', 'is_active', 'item_details']

    def get_item_details(self, obj):
        item = obj.get_item()
        if not item:
            return None
        data = {'name': item.name}
        if obj.item_type == 'avatar_frame':
            data['image_url'] = item.image.url if item.image else None
            data['css_class'] = item.css_class
        elif obj.item_type == 'profile_background':
            data['image_url'] = item.image.url if item.image else None
            data['css_class'] = item.css_class
        elif obj.item_type == 'group':
            data['color'] = item.color
            data['gradient'] = item.css_gradient
            data['icon_svg'] = item.icon.svg_code if item.icon else None
        elif obj.item_type == 'theme':
            data['css_variables'] = item.css_variables
            data['preview_colors'] = item.css_variables.get('--primary', '#8a2be2')
        return data

class PurchaseSerializer(serializers.ModelSerializer):
    product_details = ShopProductSerializer(source='product', read_only=True)

    class Meta:
        model = Purchase
        fields = ['id', 'user', 'product', 'price', 'created_at', 'refunded', 'refunded_at', 'product_details']
        read_only_fields = ['id', 'created_at', 'refunded', 'refunded_at']