from django.http import request
from django.shortcuts import redirect, render, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib.auth import login, logout
from django.contrib.auth.forms import AuthenticationForm

from .forms import RegisterForm
from core.models import CustomUser
from .models import GuideNode, Orbit, UserProgress, UserAchievement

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

    return render(
        request,
        "wiki/profile.html",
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

    achievements = UserAchievement.objects.filter(
        user=profile_user
    ).select_related("achievement")

    return {
        "profile_user": profile_user,
        "is_own_profile": request.user == profile_user,
        "completed_nodes": completed,
        "total_nodes": total,
        "progress_percent": progress_percent,
        "user_achievements": achievements,
        "favorites_count": 0,   # пока заглушка
        "current_stage": 1,      # пока заглушка
    }

@login_required
def settings_view(request, username):

    if request.user.username != username:
        return redirect(
            "user_profile",
            username=username
        )

    context = get_profile_context(
        request,
        request.user
    )

    return render(
        request,
        "wiki/settings.html",
        context
    )

@login_required
def achievements_view(request, username):

    if request.user.username != username:
        return redirect(
            "user_profile",
            username=username
        )

    context = get_profile_context(
        request,
        request.user
    )

    return render(
        request,
        "wiki/achievements.html",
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

    return render(
        request,
        "wiki/tickets.html",
        context
    )