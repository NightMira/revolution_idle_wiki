# apps/wiki/services/posts.py
from django.shortcuts import get_object_or_404
from apps.social.models import ProfilePost
from apps.core.models import CustomUser
from apps.core.services.permissions import PermissionsService

class ProfilePostService:
    @staticmethod
    def list_posts(username):
        """Все посты на стене пользователя."""
        profile_user = get_object_or_404(CustomUser, username=username)
        return ProfilePost.objects.filter(target_user=profile_user)\
                   .select_related("author").order_by("-created_at")

    @staticmethod
    def create_post(author, content):
        """Создать пост от имени автора на его же стене."""
        post = ProfilePost.objects.create(
            author=author,
            target_user=author,   # по умолчанию пост на своей стене
            content=content
        )
        return post

    @staticmethod
    def get_post(post_id):
        return get_object_or_404(ProfilePost, pk=post_id)

    @staticmethod
    def update_post(post, content):
        post.content = content
        post.save()
        return post

    @staticmethod
    def delete_post(post):
        post.delete()

    @staticmethod
    def can_modify(user, post):
        """Проверка прав: автор, владелец стены или модератор."""
        return user == post.author or user == post.target_user or user.is_superuser or PermissionsService.has_perm(user, "social.manage_posts")