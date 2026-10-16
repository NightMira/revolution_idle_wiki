from django.contrib.auth.decorators import login_required
from django.shortcuts import get_object_or_404, redirect, render

from apps.core.forms.profile import ProfileUpdateForm
from apps.core.models import CustomUser, UserGroup
from apps.core.services.permissions import PermissionsService
from apps.core.services.profile import ProfileService


def profile_view(request, username):
    profile_user = get_object_or_404(CustomUser, username=username)
    context = ProfileService.get_profile(request.user, profile_user)
    context["active_page"] = "profile"
    return render(request, "profile/profile.html", context)


@login_required
def settings_view(request, username):
    profile_user = get_object_or_404(CustomUser, username=username)

    if request.user != profile_user and not request.user.is_staff:
        return redirect("user_profile", username=username)

    if request.method == "POST":
        form = ProfileUpdateForm(
            request.POST,
            request.FILES,
            instance=profile_user,
        )
        display_group_id = request.POST.get("display_group")
        if display_group_id:
            try:
                group = (
                    PermissionsService.get_all_user_groups(profile_user)
                    .get(pk=display_group_id)
                )
                profile_user.group = group
                profile_user.save(update_fields=["group"])
            except UserGroup.DoesNotExist:
                pass

        if form.is_valid():
            form.save()
            return redirect("user_profile", username=profile_user.username)
    else:
        form = ProfileUpdateForm(instance=profile_user)

    context = ProfileService.get_profile(request.user, profile_user)
    context["form"] = form
    context["available_groups"] = PermissionsService.get_all_user_groups(profile_user)
    context["active_page"] = "settings"
    return render(request, "profile/settings.html", context)


def achievements_view(request, username):
    profile_user = get_object_or_404(CustomUser, username=username)
    context = ProfileService.get_profile(request.user, profile_user)
    context["active_page"] = "achievements"
    return render(request, "profile/achievements.html", context)


@login_required
def tickets_view(request, username):
    if request.user.username != username:
        return redirect("user_profile", username=username)

    context = ProfileService.get_profile(request.user, request.user)
    context["active_page"] = "tickets"
    return render(request, "profile/tickets.html", context)