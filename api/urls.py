from django.urls import path
from . import views

urlpatterns = [
    path('tree/', views.tree_view, name='tree'),
    path('node/<slug:slug>/', views.node_detail_view, name='node-detail'),
    path('search/', views.search_view, name='search'),
    path('favorite/', views.toggle_favorite, name='favorite'),

    path('achievements/', views.user_achievements, name='user-achievements'),
    path('achievements/unlock/', views.unlock_achievement, name='unlock-achievement'),
    path('achievements/<slug:slug>/', views.remove_achievement, name='remove-achievement'),
]