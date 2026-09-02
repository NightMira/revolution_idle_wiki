from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from django.shortcuts import get_object_or_404
from django.utils import timezone
from apps.shop.models import ShopCategory, ShopProduct, Purchase
from api.v1.shop.serializers.shop import ShopCategorySerializer, ShopProductSerializer, PurchaseSerializer
from apps.core.models import InventoryItem

# ------------------ Категории ------------------

class CategoryListCreateView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        categories = ShopCategory.objects.all()
        serializer = ShopCategorySerializer(categories, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = ShopCategorySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class CategoryDetailView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request, pk):
        category = get_object_or_404(ShopCategory, pk=pk)
        serializer = ShopCategorySerializer(category)
        return Response(serializer.data)

    def patch(self, request, pk):
        category = get_object_or_404(ShopCategory, pk=pk)
        serializer = ShopCategorySerializer(category, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        category = get_object_or_404(ShopCategory, pk=pk)
        category.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

# ------------------ Товары ------------------

class ProductListCreateView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        queryset = ShopProduct.objects.filter(is_active=True)
        category_slug = request.query_params.get('category')
        if category_slug:
            category = get_object_or_404(ShopCategory, slug=category_slug)
            queryset = queryset.filter(category=category)
        search = request.query_params.get('search')
        if search:
            # Поиск по имени связанного объекта сложен из-за разных типов,
            # поэтому фильтруем по id и имени в самом сериализаторе.
            # Здесь просто ограничимся поиском по полю item_id, а название можно отфильтровать позже.
            pass
        serializer = ShopProductSerializer(queryset, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = ShopProductSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class ProductDetailView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request, pk):
        product = get_object_or_404(ShopProduct, pk=pk)
        serializer = ShopProductSerializer(product)
        return Response(serializer.data)

    def patch(self, request, pk):
        product = get_object_or_404(ShopProduct, pk=pk)
        serializer = ShopProductSerializer(product, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        product = get_object_or_404(ShopProduct, pk=pk)
        product.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

# ------------------ Покупка ------------------

class PurchaseView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, product_id):
        product = get_object_or_404(ShopProduct, pk=product_id, is_active=True)
        user = request.user

        # Проверяем, нет ли уже предмета в инвентаре
        if InventoryItem.objects.filter(user=user, item_type=product.item_type, item_id=product.item_id).exists():
            return Response({"detail": "Предмет уже в инвентаре"}, status=status.HTTP_400_BAD_REQUEST)

        # Здесь должна быть проверка баланса. Пока просто фиксируем покупку.
        purchase = Purchase.objects.create(
            user=user,
            product=product,
            price=product.price
        )
        InventoryItem.objects.create(user=user, item_type=product.item_type, item_id=product.item_id)

        serializer = PurchaseSerializer(purchase)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class PurchaseListCreateView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        purchases = Purchase.objects.all()
        serializer = PurchaseSerializer(purchases, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = PurchaseSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class PurchaseDetailView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request, pk):
        purchase = get_object_or_404(Purchase, pk=pk)
        serializer = PurchaseSerializer(purchase)
        return Response(serializer.data)

    def post(self, request, pk, action=None):
        purchase = get_object_or_404(Purchase, pk=pk)
        if action == 'refund':
            if purchase.refunded:
                return Response({"detail": "Покупка уже возвращена"}, status=status.HTTP_400_BAD_REQUEST)
            purchase.refunded = True
            purchase.refunded_at = timezone.now()
            purchase.save()
            # Удаляем предмет из инвентаря
            InventoryItem.objects.filter(
                user=purchase.user,
                item_type=purchase.product.item_type,
                item_id=purchase.product.item_id
            ).delete()
            return Response({"success": True, "message": "Возврат выполнен"})
        return Response(status=status.HTTP_400_BAD_REQUEST)