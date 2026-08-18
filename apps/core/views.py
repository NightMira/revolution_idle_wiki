from django.shortcuts import redirect, render, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib.auth import login, logout
from django.contrib.auth.forms import AuthenticationForm
from apps.core.forms.profile import ProfileUpdateForm
from apps.core.forms.register import RegisterForm
from apps.core.models import CustomUser, UserGroup
from apps.wiki.models import GuideNode
from apps.core.services import ProfileService
from apps.core.services.permissions import PermissionsService

def login_view(request):
	if request.method == 'POST':
		form = AuthenticationForm(data=request.POST)
		if form.is_valid():
			user = form.get_user()
			login(request, user)
			return redirect('user_profile', username=user.username)
	else:
		form = AuthenticationForm()
	return render(request, 'wiki/login.html', {'form': form})

def logout_view(request):
	logout(request)
	return redirect('home')

def register_view(request):
	if request.user.is_authenticated:
		return redirect("home")
	if request.method == "POST":
		form = RegisterForm(request.POST)
		if form.is_valid():
			user = form.save()
			login(request, user)
			return redirect('user_profile', username=user.username)
	else:
		form = RegisterForm()
	return render(request, "wiki/register.html", {"form": form})

def profile_view(request, username):
	"""Профиль пользователя."""
	profile_user = get_object_or_404(CustomUser, username=username)
	context = ProfileService.get_profile(request.user, profile_user)
	context["active_page"] = "profile"
	return render(request, "profile/profile.html", context)

@login_required
def settings_view(request, username):
    profile_user = get_object_or_404(CustomUser, username=username)
    if request.user != profile_user and not request.user.is_staff:
        return redirect("user_profile", username=username)

    if request.method == 'POST':
        form = ProfileUpdateForm(request.POST, request.FILES, instance=profile_user)
        display_group_id = request.POST.get('display_group')
        if display_group_id:
            try:
                group = PermissionsService.get_all_user_groups(profile_user).get(pk=display_group_id)
                profile_user.group = group
                profile_user.save(update_fields=['group'])
            except UserGroup.DoesNotExist:
                pass
        if form.is_valid():
            form.save()
            return redirect('user_profile', username=profile_user.username)
    else:
        form = ProfileUpdateForm(instance=profile_user)

    context = ProfileService.get_profile(request.user, profile_user)
    context['form'] = form
    context['available_groups'] = PermissionsService.get_all_user_groups(profile_user)
    context["active_page"] = "settings"
    return render(request, "profile/settings.html", context)

def achievements_view(request, username):
	"""Страница достижений пользователя."""
	profile_user = get_object_or_404(CustomUser, username=username)
	context = ProfileService.get_profile(request.user, profile_user)
	context["active_page"] = "achievements"
	return render(request, "profile/achievements.html", context)

@login_required
def tickets_view(request, username):
	"""Тикеты пользователя (доступны только владельцу)."""
	if request.user.username != username:
		return redirect("user_profile", username=username)
	context = ProfileService.get_profile(request.user, request.user)
	context["active_page"] = "tickets"
	return render(request, "profile/tickets.html", context)