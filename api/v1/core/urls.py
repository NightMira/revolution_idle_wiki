from django.urls import path
from api.v1.core.views.online import OnlineCountView, OnlineUsersView
from .views.users import UserListView, UserProfileView, CurrentUserView, MeView
from .views.groups import UserGroupListCreateView, UserGroupDetailView, UserGroupsView
from .views.inventory import UserInventoryView, UserInventoryDetailView, MyInventoryView
from .views.permissions import PermissionsListView, MyPermissionsView, CheckPermissionsView

urlpatterns = [
    path("users/<str:username>/", UserProfileView.as_view(), name="api-user-profile"),
    path("auth/me/", CurrentUserView.as_view(), name="api-current-user"),
    path("users/", UserListView.as_view(), name="api-user-list"),
	path("me/", MeView.as_view(), name="api-me"),
	
    path("users/<str:username>/inventory/", UserInventoryView.as_view(), name="api-user-inventory"),
    path("users/<str:username>/inventory/<str:item_type>/<int:item_id>/", UserInventoryDetailView.as_view(), name="api-user-inventory-detail"),
	
    path("me/inventory/", MyInventoryView.as_view(), name="api-my-inventory"),
    path("me/inventory/<str:item_type>/<int:item_id>/", MyInventoryView.as_view(), name="api-my-inventory-detail"),
	
    path("groups/", UserGroupListCreateView.as_view(), name="api-group-list-create"),
    path("groups/<int:pk>/", UserGroupDetailView.as_view(), name="api-group-detail"),
    path("me/groups/", UserGroupsView.as_view(), name="api-user-groups"),
	
    path("permissions/", PermissionsListView.as_view(), name="api-permissions-list"),
    path("me/permissions/", MyPermissionsView.as_view(), name="api-my-permissions"),
	path("me/check-permissions/", CheckPermissionsView.as_view(), name="api-check-permissions"),

    path("online/users/", OnlineUsersView.as_view(), name="api-online-users"),
    path("online/count/", OnlineCountView.as_view(), name="api-online-count"),
]