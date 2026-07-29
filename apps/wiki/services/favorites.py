from apps.wiki.models import UserFavorite

class FavoriteService:
    @staticmethod
    def add(user, node):
        return UserFavorite.objects.get_or_create(user=user, node=node)

    @staticmethod
    def remove(user, node):
        UserFavorite.objects.filter(user=user, node=node).delete()

    @staticmethod
    def toggle(user, node):
        if FavoriteService.exists(user, node):
            FavoriteService.remove(user, node)
            return False
        else:
            FavoriteService.add(user, node)
            return True

    @staticmethod
    def list(user):
        return UserFavorite.objects.filter(user=user).select_related("node")

    @staticmethod
    def exists(user, node):
        return UserFavorite.objects.filter(user=user, node=node).exists()