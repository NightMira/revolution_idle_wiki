from django.contrib import admin
from .models import ShopCategory, ShopProduct, AvatarFrame, ProfileBackground

@admin.register(ShopCategory)
class ShopCategoryAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'item_type', 'order']
    list_filter = ['item_type']
    prepopulated_fields = {'slug': ('name',)}

@admin.register(ShopProduct)
class ShopProductAdmin(admin.ModelAdmin):
    list_display = ['id', 'category', 'item_type', 'item_id', 'price', 'is_active']
    list_filter = ['category', 'item_type', 'is_active']

@admin.register(AvatarFrame)
class AvatarFrameAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'is_active']
    prepopulated_fields = {'slug': ('name',)}

@admin.register(ProfileBackground)
class ProfileBackgroundAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'is_active']
    prepopulated_fields = {'slug': ('name',)}