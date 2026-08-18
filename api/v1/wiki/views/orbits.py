from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from apps.wiki.models import Orbit
from api.v1.wiki.serializers.orbit import OrbitSerializer

class OrbitListCreateView(APIView):
    def get(self, request):
        orbits = Orbit.objects.all().order_by('order')
        serializer = OrbitSerializer(orbits, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = OrbitSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class OrbitDetailView(APIView):
    def get(self, request, pk):
        orbit = get_object_or_404(Orbit, pk=pk)
        serializer = OrbitSerializer(orbit)
        return Response(serializer.data)

    def patch(self, request, pk):
        orbit = get_object_or_404(Orbit, pk=pk)
        serializer = OrbitSerializer(orbit, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        orbit = get_object_or_404(Orbit, pk=pk)
        orbit.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)