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

        result = []
        for node in nodes:
            status = "completed" if node.id in completed else "available"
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