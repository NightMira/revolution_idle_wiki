# api/v1/core/views/permissions.py


from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.services.permissions import PermissionsService
from apps.core.models import Permission
from api.v1.core.serializers.permissions import PermissionSerializer
from api.v1.permissions import CanManagePermissions


class PermissionsListView(APIView):
    """Каталог всех доступных бизнес-разрешений."""

    permission_classes = [CanManagePermissions]

    def get(self, request):
        permission = Permission.objects.all()
        serializer = PermissionSerializer(permission, many=True)
        return Response(serializer.data)

class MyPermissionsView(APIView):
    """Права и административные возможности текущего пользователя."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        return Response({
            "permissions": sorted(
                PermissionsService.get_all_permissions(user)
            ),
            "is_staffed": user.is_staffed,
            "is_superuser": user.is_superuser,
            "can_manage_permissions": (
                user.is_superuser or user.is_staffed
            ),
        })


class CheckPermissionsView(APIView):
    """
    Проверяет бизнес-разрешения текущего пользователя.

    POST:
    {
        "permissions": [
            "wiki.manage_nodes",
            "core.manage_users"
        ]
    }
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        permissions = request.data.get("permissions", [])

        if not isinstance(permissions, list):
            return Response(
                {"detail": "permissions must be a list"},
                status=400,
            )

        if not all(isinstance(key, str) for key in permissions):
            return Response(
                {"detail": "Every permission key must be a string"},
                status=400,
            )

        result = {
            key: PermissionsService.has_perm(request.user, key)
            for key in permissions
        }

        return Response(result)
