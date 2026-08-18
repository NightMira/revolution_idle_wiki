from rest_framework import serializers
from apps.wiki.models import Orbit

class OrbitSerializer(serializers.ModelSerializer):
    class Meta:
        model = Orbit
        fields = ['id', 'name', 'order', 'description']