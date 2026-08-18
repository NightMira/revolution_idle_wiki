from django.urls import path
from .views.tree import TreeAPIView
from .views.nodes import NodeDetailView, NodeListView, NodeCreateView
from .views.orbits import OrbitListCreateView, OrbitDetailView
from .views.categories import CategoryListCreateView, CategoryDetailView
from .views.progress import CompleteNodeAPIView
from .views.favorites import FavoriteAPIView
from .views.achievement import AchievementListCreateView, AchievementDetailView
from .views.statistics import WikiStatisticsView
from .views.themes import ThemeListCreateView, ThemeDetailView

urlpatterns = [
    path("tree/", TreeAPIView.as_view(), name="api-tree"),

    path("nodes/", NodeListView.as_view(), name="api-node-list"),
    path("nodes/<slug:slug>/", NodeDetailView.as_view(), name="api-node-detail"),
    path("nodes/create/", NodeCreateView.as_view(), name="api-node-create"),
	
    path("orbits/", OrbitListCreateView.as_view(), name="api-orbit-list-create"),
    path("orbits/<int:pk>/", OrbitDetailView.as_view(), name="api-orbit-detail"),
	
    path("categories/", CategoryListCreateView.as_view(), name="api-category-list-create"),
    path("categories/<int:pk>/", CategoryDetailView.as_view(), name="api-category-detail"),

    # progress
    path("progress/<slug:slug>/complete/", CompleteNodeAPIView.as_view(), name="api-progress-complete"),

    # favorites
    path("favorites/<slug:slug>/", FavoriteAPIView.as_view(), name="api-favorite-toggle"),
    path("favorites/", FavoriteAPIView.as_view(), name="api-favorite-list"),

    # achievements
	path("achievements/list/", AchievementListCreateView.as_view(), name="api-achievement-list-create"),
    path("achievements/<int:pk>/", AchievementDetailView.as_view(), name="api-achievement-detail"),

    path("statistics/", WikiStatisticsView.as_view(), name="api-wiki-statistics"),

    path("themes/", ThemeListCreateView.as_view(), name="api-theme-list-create"),
    path("themes/<int:pk>/", ThemeDetailView.as_view(), name="api-theme-detail"),
]