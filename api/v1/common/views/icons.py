from rest_framework.views import APIView
from rest_framework.response import Response
from apps.common.models import Icon
from api.v1.common.serializers.icon import IconSerializer

class IconListView(APIView):
    def get(self, request):
        icons = Icon.objects.all()
        serializer = IconSerializer(icons, many=True)
        return Response(serializer.data)