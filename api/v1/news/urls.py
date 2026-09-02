from django.urls import path
from .views.news import NewsCategoryListCreateView, NewsCategoryDetailView, NewsPostListCreateView, NewsPostDetailView

urlpatterns = [
    path('categories/', NewsCategoryListCreateView.as_view(), name='api-news-categories'),
    path('categories/<int:pk>/', NewsCategoryDetailView.as_view(), name='api-news-category-detail'),
    path('posts/', NewsPostListCreateView.as_view(), name='api-news-posts'),
    path('posts/<int:pk>/', NewsPostDetailView.as_view(), name='api-news-post-detail'),
]