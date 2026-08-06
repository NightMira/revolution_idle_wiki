from rest_framework import serializers
from apps.common.models import Icon

class IconSerializer(serializers.ModelSerializer):
    class Meta:
        model = Icon
        fields = ['id', 'name', 'svg_code']