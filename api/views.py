from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view
from rest_framework.response import Response
from wiki.models import GuideNode

@api_view(['GET'])
def tree_view(request):
    """Возвращает всё дерево"""
    nodes = GuideNode.objects.filter(is_published=True).select_related('orbit', 'parent')
    data = [{
        'id': n.id,
        'title': n.title,
        'slug': n.slug,
        'orbit': n.orbit_id,
        'parent': n.parent_id,
        'short_description': n.short_description,
        'icon': n.icon,
        'x': None,  # рассчитывается на фронте
        'y': None,
    } for n in nodes]
    return Response(data)

@api_view(['GET'])
def node_detail_view(request, slug):
    node = get_object_or_404(GuideNode, slug=slug, is_published=True)
    return Response({
        'id': node.id,
        'title': node.title,
        'short_description': node.short_description,
        'full_guide_url': node.full_guide.url if node.full_guide else None,
    })

@api_view(['GET'])
def search_view(request):
    q = request.GET.get('q', '')
    if len(q) < 2:
        return Response([])
    nodes = GuideNode.objects.filter(title__icontains=q, is_published=True)[:10]
    return Response([{'id': n.id, 'title': n.title, 'slug': n.slug} for n in nodes])

@api_view(['POST'])
def toggle_favorite(request):
    # Заглушка — позже добавим логику
    return Response({'status': 'ok'})