from apps.wiki.models import GuideNode

class TreeService:
    @staticmethod
    def get_tree(user=None):
        nodes = GuideNode.objects.select_related(
            "orbit", "category", "icon", "parent"
        ).prefetch_related("children").order_by("orbit__order", "order")

        if not (user and user.is_authenticated and user.is_staff):
            nodes = nodes.filter(is_published=True)
        return {
            "nodes": TreeService.serialize_nodes(nodes, user),
            "links": TreeService.serialize_links(nodes),
            "orbits": TreeService.serialize_orbits(nodes),
        }

    @staticmethod
    def serialize_nodes(nodes, user=None):
        completed = set()
        favorites = set()
        if user and user.is_authenticated:
            completed = set(user.progress.values_list("node_id", flat=True))
            favorites = set(user.favorites.values_list("node_id", flat=True))

        # Определяем текущую ноду главной линии
        current_node_id = None
        if user and user.is_authenticated:
            main_nodes = [n for n in nodes if n.is_main and n.id not in completed]
            # Сортировка по порядку орбиты и ноды
            main_nodes.sort(key=lambda n: (n.orbit.order, n.order))
            for mn in main_nodes:
                if mn.parent_id is None or mn.parent_id in completed:
                    current_node_id = mn.id
                    break

        result = []
        for node in nodes:
            if node.id in completed:
                status = "completed"
            else:
                parent_completed = (node.parent_id is None) or (node.parent_id in completed)
                if parent_completed:
                    if node.id == current_node_id:
                        status = "current"
                    else:
                        status = "available"
                else:
                    status = "locked"

            result.append({
                "id": node.id,
                "title": node.title,
                "slug": node.slug,
                "parent": node.parent_id,
                "order": node.order,
                "short_description": node.short_description,
                "category": {
                    "id": node.category_id,
                    "name": node.category.name if node.category else None,
                    "category_color": node.category.color if node.category else "#888888",
                    "category_icon": node.category.icon if node.category else None
                },
                "orbit": {
                    "id": node.orbit_id,
                    "order": node.orbit.order,
                    "name": node.orbit.name,
                },
                "icon": {
                    "id": node.icon.id,
                    "svg_code": node.icon.svg_code,
                } if node.icon else None,
                "status": status,
                "favorite": node.id in favorites,
                "is_published": node.is_published,
                "is_main": node.is_main,
                "x": 0,
                "y": 0,
            })
        return result

    @staticmethod
    def serialize_links(nodes):
        return [
            {"id": f"{node.parent_id}-{node.id}", "source": node.parent_id, "target": node.id}
            for node in nodes if node.parent_id
        ]

    @staticmethod
    def serialize_orbits(nodes):
        orbits = {}
        for node in nodes:
            orbit = node.orbit
            if orbit.id not in orbits:
                orbits[orbit.id] = {"id": orbit.id, "order": orbit.order, "name": orbit.name, "radius": 0}
        return sorted(orbits.values(), key=lambda x: x["order"])