from django.contrib import admin
from django.urls import path, include
from django.contrib.sitemaps.views import sitemap
from wiki.sitemaps import NodeSitemap

urlpatterns = [
    path('admin/', admin.site.urls),
    path('sitemap.xml', sitemap, {'sitemaps': {'nodes': NodeSitemap}}, name='django.contrib.sitemaps.views.sitemap'),
    path('', include('wiki.urls')),
]