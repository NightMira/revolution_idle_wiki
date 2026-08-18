from django.urls import include, path

urlpatterns = [
    path('common/', include('api.v1.common.urls')),
    path('social/', include('api.v1.social.urls')),
    path('wiki/', include('api.v1.wiki.urls')),
    path('core/', include('api.v1.core.urls')),
	path('debug/', include('api.v1.debug.urls')),
]