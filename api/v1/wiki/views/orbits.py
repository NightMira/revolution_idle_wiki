from rest_framework.views import APIView
from rest_framework.response import Response
from apps.wiki.models import Orbit
from api.v1.wiki.serializers.orbit import OrbitSerializer

class OrbitListView(APIView):
    def get(self, request):
        orbits = Orbit.objects.all().order_by('order')
        serializer = OrbitSerializer(orbits, many=True)
        return Response(serializer.data)