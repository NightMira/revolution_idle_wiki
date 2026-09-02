from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.views.decorators.http import require_GET, require_POST, require_http_methods

from apps.core.services.steam import SteamService, SteamApiError


from django.contrib import messages
from django.contrib.auth import login, logout
from django.contrib.auth.decorators import login_required
from django.contrib.auth.forms import AuthenticationForm
from django.shortcuts import (
	get_object_or_404,
	redirect,
	render,
)

from apps.core.forms.profile import ProfileUpdateForm
from apps.core.forms.register import RegisterForm
from apps.core.models import CustomUser, UserGroup
from apps.core.services.steam import SteamService
from apps.core.services.permissions import PermissionsService
from apps.core.services.profile import ProfileService


def login_view(request):

	if request.method == "POST":

		form = AuthenticationForm(
			request,
			data=request.POST
		)

		if form.is_valid():

			user = form.get_user()

			login(request, user)

			return redirect(
				"user_profile",
				username=user.username
			)

	else:
		form = AuthenticationForm(request)

	return render(
		request,
		"wiki/login.html",
		{
			"form": form,
		}
	)


def logout_view(request):

	logout(request)

	return redirect("home")


def register_view(request):

	if request.user.is_authenticated:
		return redirect("home")

	if request.method == "POST":

		form = RegisterForm(request.POST)

		if form.is_valid():

			user = form.save()

			login(request, user)

			return redirect(
				"user_profile",
				username=user.username
			)

	else:
		form = RegisterForm()

	return render(
		request,
		"wiki/register.html",
		{
			"form": form,
		}
	)


def profile_view(request, username):

	profile_user = get_object_or_404(
		CustomUser,
		username=username
	)

	context = ProfileService.get_profile(
		request.user,
		profile_user
	)

	context["active_page"] = "profile"

	return render(
		request,
		"profile/profile.html",
		context
	)


@login_required
def settings_view(request, username):

	profile_user = get_object_or_404(
		CustomUser,
		username=username
	)

	if (
		request.user != profile_user
		and not request.user.is_staff
	):
		return redirect(
			"user_profile",
			username=username
		)

	if request.method == "POST":

		form = ProfileUpdateForm(
			request.POST,
			request.FILES,
			instance=profile_user,
		)

		display_group_id = request.POST.get(
			"display_group"
		)

		if display_group_id:

			try:

				group = (
					PermissionsService
					.get_all_user_groups(profile_user)
					.get(pk=display_group_id)
				)

				profile_user.group = group

				profile_user.save(
					update_fields=["group"]
				)

			except UserGroup.DoesNotExist:
				pass

		if form.is_valid():

			form.save()

			return redirect(
				"user_profile",
				username=profile_user.username
			)

	else:

		form = ProfileUpdateForm(
			instance=profile_user
		)

	context = ProfileService.get_profile(
		request.user,
		profile_user
	)

	context["form"] = form

	context["available_groups"] = (
		PermissionsService
		.get_all_user_groups(profile_user)
	)

	context["active_page"] = "settings"

	return render(
		request,
		"profile/settings.html",
		context
	)


def achievements_view(request, username):

	profile_user = get_object_or_404(
		CustomUser,
		username=username
	)

	context = ProfileService.get_profile(
		request.user,
		profile_user
	)

	context["active_page"] = "achievements"

	return render(
		request,
		"profile/achievements.html",
		context
	)


@login_required
def tickets_view(request, username):

	if request.user.username != username:

		return redirect(
			"user_profile",
			username=username
		)

	context = ProfileService.get_profile(
		request.user,
		request.user
	)

	context["active_page"] = "tickets"

	return render(
		request,
		"profile/tickets.html",
		context
	)


def users_page(request):

	return render(
		request,
		"users/users.html",
		{
			"active_page": "users",
		}
	)

@login_required
@require_GET
def steam_connection(request):
    user = request.user

    return JsonResponse({
        "connected": bool(user.steam_id),
        "steam_id": user.steam_id,
        "username": user.steam_username,
        "avatar": user.steam_avatar,
        "profile_url": user.steam_profile_url,
        "last_sync": (
            user.last_steam_sync.isoformat()
            if user.last_steam_sync
            else None
        ),
    })


@login_required
@require_GET
def steam_profile(request):
    if not request.user.steam_id:
        return JsonResponse({
            "connected": False,
            "profile": None,
        })

    try:
        profile = SteamService.get_player_summary(
            request.user.steam_id
        )
    except SteamApiError as exc:
        return JsonResponse(
            {"error": str(exc)},
            status=502,
        )

    return JsonResponse({
        "connected": True,
        "profile": profile,
    })


@login_required
@require_GET
def steam_achievements(request):
    user = request.user

    achievements = user.steam_achievements.all()

    return JsonResponse({
        "connected": bool(user.steam_id),

        "achievements": [
            {
                "api_name": a.api_name,
                "name": a.display_name,
                "description": a.description,
                "achieved": a.achieved,
                "unlock_time": (
                    a.unlock_time.isoformat()
                    if a.unlock_time
                    else None
                ),
                "icon": a.icon_url,
                "icon_gray": a.icon_gray_url,
            }
            for a in achievements
        ],
    })


@login_required
@require_POST
def steam_refresh(request):
    if not request.user.steam_id:
        return JsonResponse(
            {
                "error": "Steam account is not connected."
            },
            status=400,
        )

    try:
        result = SteamService.sync_user(
            request.user
        )
    except SteamApiError as exc:
        return JsonResponse(
            {"error": str(exc)},
            status=502,
        )

    return JsonResponse({
        "success": True,
        "profile": result["profile"],
        "achievements": result["achievements"],
    })


@login_required
@require_GET
def steam_games(request):
    if not request.user.steam_id:
        return JsonResponse(
            {
                "error": "Steam account is not connected."
            },
            status=400,
        )

    try:
        data = SteamService.get_owned_games(
            request.user.steam_id
        )
    except SteamApiError as exc:
        return JsonResponse(
            {"error": str(exc)},
            status=502,
        )

    return JsonResponse(data)


@login_required
@require_GET
def steam_level(request):
    if not request.user.steam_id:
        return JsonResponse({
            "level": None,
        })

    try:
        level = SteamService.get_steam_level(
            request.user.steam_id
        )
    except SteamApiError as exc:
        return JsonResponse(
            {"error": str(exc)},
            status=502,
        )

    return JsonResponse({
        "level": level,
    })


@login_required
@require_http_methods(["DELETE"])
def steam_unlink(request):
    user = request.user

    user.steam_id = None
    user.steam_username = None
    user.steam_avatar = None
    user.steam_profile_url = None
    user.last_steam_sync = None

    user.save(
        update_fields=[
            "steam_id",
            "steam_username",
            "steam_avatar",
            "steam_profile_url",
            "last_steam_sync",
        ]
    )

    user.steam_achievements.all().delete()

    return JsonResponse({
        "success": True,
    })