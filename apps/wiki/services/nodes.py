from django.db import transaction
from apps.wiki.models import GuideNode, Category, Orbit
from apps.common.models import Icon

class NodeService:
    @staticmethod
    def get_node(slug):
        return GuideNode.objects.select_related("orbit", "category", "icon", "parent").get(slug=slug)

    @staticmethod
    @transaction.atomic
    def create_node(*, title, category, orbit, parent=None, order=0, icon=None,
                    short_description="", full_guide="", is_main=False, is_published=False, slug=None):
        node = GuideNode.objects.create(
            title=title,
            slug=slug or "",
            category=category,
            orbit=orbit,
            parent=parent,
            order=order,
            icon=icon,
            short_description=short_description,
            full_guide=full_guide,
            is_main=is_main,
            is_published=is_published
        )
        return node

    @staticmethod
    @transaction.atomic
    def update_node(node, data):
        direct_fields = ["title", "slug", "order", "short_description", "full_guide", "is_main", "is_published"]
        for field in direct_fields:
            if field in data:
                setattr(node, field, data[field])

        if "category" in data:
            cat_id = data["category"]
            node.category = Category.objects.get(pk=cat_id) if cat_id else None
        if "orbit" in data:
            node.orbit = Orbit.objects.get(pk=data["orbit"])
        if "parent" in data:
            parent_id = data["parent"]
            node.parent = GuideNode.objects.get(pk=parent_id) if parent_id else None
        if "icon" in data:
            icon_id = data["icon"]
            node.icon = Icon.objects.get(pk=icon_id) if icon_id else None
        node.save()
        return node

    @staticmethod
    @transaction.atomic
    def delete_node(node):
        if node.children.exists():
            raise ValueError("Нельзя удалить ноду с дочерними элементами")
        node.delete()