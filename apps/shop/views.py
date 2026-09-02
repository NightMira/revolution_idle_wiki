from django.shortcuts import render

def shop_page(request):
    """Страница магазина."""
    return render(request, 'shop/shop.html')