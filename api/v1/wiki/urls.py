from django.urls import path
from .views.tree import TreeAPIView
from .views.nodes import NodeListView, NodeCreateView, NodeDeleteView, NodeUpdateView, NodeAPIView
from .views.orbits import OrbitListView
from .views.categories import CategoryListView
from .views.progress import CompleteNodeAPIView
from .views.favorites import FavoriteAPIView
from .views.achievement import AchievementListView, AchievementUnlockView, AchievementRemoveView

urlpatterns = [
    path("tree/", TreeAPIView.as_view(), name="api-tree"),

    path("nodes/", NodeListView.as_view(), name="api-node-list"), 
    path("nodes/create/", NodeCreateView.as_view(), name="api-node-create"),
    path("nodes/<slug:identifier>/update/", NodeUpdateView.as_view(), name="api-node-update"),
    path("nodes/<slug:identifier>/delete/", NodeDeleteView.as_view(), name="api-node-delete"),
    path("nodes/<slug:slug>/", NodeAPIView.as_view(), name="api-node-detail"),
    path("orbits/", OrbitListView.as_view(), name="api-orbit-list"),
    path("categories/", CategoryListView.as_view(), name="api-category-list"),

    # progress
    path("progress/<slug:slug>/complete/", CompleteNodeAPIView.as_view(), name="api-progress-complete"),

    # favorites
    path("favorites/<slug:slug>/", FavoriteAPIView.as_view(), name="api-favorite-toggle"),
    path("favorites/", FavoriteAPIView.as_view(), name="api-favorite-list"),

    # achievements
    path("achievements/", AchievementListView.as_view(), name="api-achievement-list"),
    path("achievements/unlock/", AchievementUnlockView.as_view(), name="api-achievement-unlock"),
    path("achievements/<slug:slug>/", AchievementRemoveView.as_view(), name="api-achievement-remove"),
]