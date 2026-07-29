from rest_framework import serializers
from apps.wiki.models import GuideNode

class GuideNodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = GuideNode
        fields = "__all__"