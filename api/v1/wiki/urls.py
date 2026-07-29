from django.urls import path
from .views.tree import TreeAPIView
from .views.nodes import NodeAPIView
from .views.progress import CompleteNodeAPIView
from .views.favorites import FavoriteAPIView
from .views.achievement import AchievementListView, AchievementUnlockView, AchievementRemoveView

urlpatterns = [
    path("tree/", TreeAPIView.as_view(), name="api-tree"),
    path("nodes/<slug:slug>/", NodeAPIView.as_view(), name="api-node-detail"),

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