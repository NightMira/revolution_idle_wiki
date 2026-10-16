from django.shortcuts import render

from apps.wiki.services.tree import TreeService
from apps.core.services.profile import ProfileService


def home(request):
    context = TreeService.get_tree(user=request.user)

    if request.user.is_authenticated:
        context.update(
            ProfileService.get_profile(request.user, request.user)
        )

    return render(request, "wiki/home.html", context)

