from django.shortcuts import get_object_or_404
from apps.wiki.models import GuideNode

class NodeService:
    @staticmethod
    def get_node(slug):
        return GuideNode.objects.select_related("orbit", "category", "icon", "parent").get(slug=slug)

    @staticmethod
    def get_children(node):
        return node.children.filter(is_published=True).order_by("order")

    @staticmethod
    def get_path(node):
        """Возвращает список родительских нод от корня до текущей."""
        path = []
        current = node
        while current is not None:
            path.append(current)
            current = current.parent
        return list(reversed(path))

    @staticmethod
    def publish(user, **data):
        return GuideNode.objects.create(author=user, **data)

    @staticmethod
    def update(node, **data):
        for attr, value in data.items():
            setattr(node, attr, value)
        node.save()
        return node

    @staticmethod
    def delete(node):
        node.delete()