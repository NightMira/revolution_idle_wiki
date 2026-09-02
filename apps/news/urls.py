from django.urls import path
from . import views

urlpatterns = [
    path('', views.news_list_page, name='news_list'),
]