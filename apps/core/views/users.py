from django.shortcuts import render


def users_page(request):
    return render(
        request,
        "users/users.html",
        {"active_page": "users"},
    )