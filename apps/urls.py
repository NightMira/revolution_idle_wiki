from django.urls import path, include

urlpatterns = [
	path('', include('apps.core.urls')),
	path('', include('apps.wiki.urls')),
	path('shop/', include('apps.shop.urls')),
	path('news/', include('apps.news.urls')),
]