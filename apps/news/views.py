from django.shortcuts import render
from apps.core.services.profile import ProfileService

def news_list_page(request):
	context = ProfileService.get_profile(request.user, request.user)
	return render(request, 'news/news_list.html', context)