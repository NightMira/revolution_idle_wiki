from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from apps.core.services.permissions import PermissionsService

class PermissionsListView(APIView):
    """Список всех прав (только для администраторов)."""
    permission_classes = [IsAdminUser]

    def get(self, request):
        choices = PermissionsService.get_all_permission_choices()
        return Response(choices)


class MyPermissionsView(APIView):
    """Права текущего пользователя."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        perms = PermissionsService.get_all_permissions(request.user)
        return Response({
            'permissions': list(perms),
            'is_superuser': request.user.is_superuser,
        })

class CheckPermissionsView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        """
        Принимает {"permissions": ["wiki.manage_nodes", "core.manage_users"]}
        Возвращает {"wiki.manage_nodes": true, "core.manage_users": false}
        """
        perms = request.data.get('permissions', [])
        if not isinstance(perms, list):
            return Response({"detail": "permissions must be a list"}, status=400)

        result = {}
        for perm in perms:
            result[perm] = PermissionsService.has_perm(request.user, perm)
        return Response(result)