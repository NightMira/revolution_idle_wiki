from django.urls import path
from .views.shop import (
    CategoryListCreateView, CategoryDetailView,
    ProductListCreateView, ProductDetailView,
    PurchaseView, PurchaseListCreateView, PurchaseDetailView
)

urlpatterns = [
    path('categories/', CategoryListCreateView.as_view(), name='shop-api-categories'),
    path('categories/<int:pk>/', CategoryDetailView.as_view(), name='shop-api-category-detail'),

    path('products/', ProductListCreateView.as_view(), name='shop-api-products'),
    path('products/<int:pk>/', ProductDetailView.as_view(), name='shop-api-product-detail'),

    path('purchase/<int:product_id>/', PurchaseView.as_view(), name='shop-api-purchase'),
    path('purchases/', PurchaseListCreateView.as_view(), name='shop-api-purchases'),
    path('purchases/<int:pk>/', PurchaseDetailView.as_view(), name='shop-api-purchase-detail'),
    path('purchases/<int:pk>/refund/', PurchaseDetailView.as_view(), {'action': 'refund'}, name='shop-api-purchase-refund'),
]