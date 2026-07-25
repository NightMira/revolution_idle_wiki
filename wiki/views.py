from django.http import request
from django.shortcuts import redirect, render, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib.auth import login, logout
from django.contrib.auth.forms import AuthenticationForm

from .forms import RegisterForm
from core.models import CustomUser
from .models import Achievement, GuideNode, Orbit, UserProgress, UserAchievement

def login_view(request):
    if request.method == 'POST':
        form = AuthenticationForm(data=request.POST)
        if form.is_valid():
            user = form.get_user()
            login(request, form.get_user())
            return redirect('user_profile', username=user.username)
    else:
        form = AuthenticationForm()
    return render(request, 'wiki/login.html', {'form': form})

def logout_view(request):
    logout(request)
    return redirect('home')

def register_view(request):
    """Регистрация пользователя"""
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

def home(request):
    orbits = Orbit.objects.prefetch_related('nodes').all()
    return render(request, 'wiki/home.html', {'orbits': orbits})

def node_detail(request, slug):
    node = get_object_or_404(GuideNode, slug=slug, is_published=True)
    return render(request, 'wiki/node_detail.html', {'node': node})

def orbit_detail(request, pk):
    orbit = get_object_or_404(Orbit, pk=pk)
    return render(request, 'wiki/orbit_detail.html', {'orbit': orbit})

def profile_view(request, username):
    profile_user = get_object_or_404(
        CustomUser,
        username=username
    )

    context = get_profile_context(
        request,
        profile_user
    )
    context["active_page"] = "profile"

    return render(
        request,
        "profile/profile.html",
        context
    )

def get_profile_context(request, profile_user):
    completed = UserProgress.objects.filter(
        user=profile_user
    ).count()

    total = GuideNode.objects.filter(
        is_published=True
    ).count()

    progress_percent = round(
        completed / total * 100,
        1
    ) if total else 0

    
    level = profile_user.get_level()

    group = profile_user.get_group()

    # achievements = Achievement.objects.all()

    unlocked_ids = set(
        UserAchievement.objects.filter(
            user=profile_user
            ).values_list(
            "achievement_id",
            flat=True
            )
        )

    def prepare(queryset):
        result = []

        for achievement in queryset:
            achievement.unlocked = achievement.id in unlocked_ids
            result.append(achievement)

        return result

    return {
        "profile_user": profile_user,
        "is_own_profile": request.user == profile_user,
        "completed_nodes": completed,
        "total_nodes": total,
        "progress_percent": progress_percent,
        # "user_achievements": unlocked,
        "favorites_count": 0,   # пока заглушка
        "current_stage": 1,      # пока заглушка
        "user_level": level,
        "user_group": group,
        # "all_achievements": achievements,
        "game_achievements": prepare(Achievement.objects.filter(type="game_normal")),
        "secret_achievements": prepare(Achievement.objects.filter(type="game_secret")),
        "site_achievements": prepare(Achievement.objects.filter(type="site")),
        "unlocked_count": len(unlocked_ids),
        "total_achievements": Achievement.objects.count(),
    }
    

@login_required
def settings_view(request, username):
    profile_user = get_object_or_404(
            CustomUser,
            username=username
        )
    
    if (
        request.user != profile_user
        and
        not request.user.is_staff
    ):
        return redirect(
            "user_profile",
            username=username
        )

    context = get_profile_context(
        request,
        profile_user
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
    
    if request.user.username != username:
        return redirect(
            "user_profile",
            username=username
        )

    context = get_profile_context(
        request,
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

    context = get_profile_context(
        request,
        request.user
    )
    context["active_page"] = "tickets"

    return render(
        request,
        "profile/tickets.html",
        context
    )