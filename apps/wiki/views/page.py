from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from apps.wiki.models import GuideNode, Orbit
from apps.wiki.services.tree import TreeService
from apps.core.services.profile import ProfileService
from apps.core.models import CustomUser

def home(request):
	context = ProfileService.get_profile(request.user, request.user)
	data = TreeService.get_tree(user=request.user)
	data.update(context)
	return render(request, "wiki/home.html", data)

