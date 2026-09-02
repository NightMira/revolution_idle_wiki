from rest_framework.views import APIView
from rest_framework.response import Response
from apps.core.services.online import OnlineService
from api.v1.core.serializers.users import UserListSerializer

class OnlineUsersView(APIView):
    def get(self, request):
        users = OnlineService.get_online_users()
        serializer = UserListSerializer(users, many=True)
        return Response(serializer.data)

class OnlineCountView(APIView):
    def get(self, request):
        return Response({'online_count': OnlineService.get_online_count()})