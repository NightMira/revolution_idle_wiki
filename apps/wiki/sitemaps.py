from django.contrib.sitemaps import Sitemap
from django.urls import reverse
from .models import GuideNode

class NodeSitemap(Sitemap):
    changefreq = "weekly"
    priority = 0.8

    def items(self):
        return GuideNode.objects.filter(is_published=True)

    def lastmod(self, obj):
        return obj.updated_at

    def location(self, obj):
        return reverse('node_detail', args=[obj.slug])