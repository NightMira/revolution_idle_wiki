from django.contrib import admin
from django.urls import path, include
from django.conf.urls.i18n import i18n_patterns
from django.views.i18n import set_language
from django.contrib.sitemaps.views import sitemap
from wiki.sitemaps import NodeSitemap

urlpatterns = [
    path('admin/', admin.site.urls),
    path('i18n/setlang/', set_language, name='set_language'),
    path('sitemap.xml', sitemap, {'sitemaps': {'nodes': NodeSitemap}}, name='django.contrib.sitemaps.views.sitemap'),
    path('', include('wiki.urls')),
    path('api/', include('api.urls')),
]