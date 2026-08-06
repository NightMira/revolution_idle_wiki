# apps/wiki/services/nodes.py
from django.db import transaction
from apps.common.models import Icon
from apps.wiki.models import GuideNode
from apps.wiki.models import Category
from apps.wiki.models import Orbit

class NodeService:
    @staticmethod
    def get_node(slug):
        return GuideNode.objects.select_related("orbit", "category", "icon", "parent").get(slug=slug)

    @staticmethod
    def get_children(node):
        return node.children.filter(is_published=True).order_by("order")

    @staticmethod
    def get_path(node):
        path = []
        current = node
        while current is not None:
            path.append(current)
            current = current.parent
        return list(reversed(path))

    @staticmethod
    @transaction.atomic
    def create_node(*, title, category, orbit, parent=None, order=0, icon=None, short_description="", is_published=True):
        node = GuideNode.objects.create(
            title=title,
            category=category,
            orbit=orbit,
            parent=parent,
            order=order,
            icon=icon,
            short_description=short_description,
            is_published=is_published
        )
        return node

    @staticmethod
    @transaction.atomic
    def update_node(node, data):
        # Список полей, которые можно обновлять напрямую (не связи)
        direct_fields = [
            "title", "slug", "order", "short_description",
            "full_guide", "is_published"
        ]

        for field in direct_fields:
            if field in data:
                setattr(node, field, data[field])

        # Связи: category, orbit, parent, icon
        if "category" in data:
            cat_id = data["category"]
            if cat_id:
                node.category = Category.objects.get(pk=cat_id)
            else:
                node.category = None

        if "orbit" in data:
            orbit_id = data["orbit"]
            if orbit_id:
                node.orbit = Orbit.objects.get(pk=orbit_id)
            else:
                raise ValueError("Поле 'orbit' обязательно")

        if "parent" in data:
            parent_id = data["parent"]
            if parent_id:
                node.parent = GuideNode.objects.get(pk=parent_id)
            else:
                node.parent = None

        if "icon" in data:
            icon_id = data["icon"]
            if icon_id:
                node.icon = Icon.objects.get(pk=icon_id)
            else:
                node.icon = None

        node.save()
        return node

    @staticmethod
    @transaction.atomic
    def delete_node(node):
        if node.children.exists():
            raise ValueError("Нельзя удалить ноду с дочерними элементами")
        node.delete()