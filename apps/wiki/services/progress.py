from apps.wiki.models import UserProgress, GuideNode

class ProgressService:
    @staticmethod
    def complete(user, node):
        progress, created = UserProgress.objects.get_or_create(user=user, node=node)
        return progress

    @staticmethod
    def undo(user, node):
        UserProgress.objects.filter(user=user, node=node).delete()

    @staticmethod
    def get_progress(user):
        completed_nodes = GuideNode.objects.filter(progress__user=user, is_published=True)
        total_nodes = GuideNode.objects.filter(is_published=True).count()
        return {
            "completed_nodes": completed_nodes,
            "total_nodes": total_nodes,
            "percent": round(completed_nodes.count() / total_nodes * 100, 1) if total_nodes else 0,
        }

    @staticmethod
    def get_percent(user):
        data = ProgressService.get_progress(user)
        return data["percent"]