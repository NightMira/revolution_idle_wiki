from django.shortcuts import render, get_object_or_404
from .models import GuideNode, Orbit

def home(request):
    orbits = Orbit.objects.prefetch_related('nodes').all()
    return render(request, 'wiki/home.html', {'orbits': orbits})

def node_detail(request, slug):
    node = get_object_or_404(GuideNode, slug=slug, is_published=True)
    return render(request, 'wiki/node_detail.html', {'node': node})

def orbit_detail(request, pk):
    orbit = get_object_or_404(Orbit, pk=pk)
    return render(request, 'wiki/orbit_detail.html', {'orbit': orbit})