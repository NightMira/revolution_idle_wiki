# apps/core/services/profile.py

from django.db.models import Sum

from apps.core.models import CustomUser
from apps.wiki.models import (
	Achievement,
	GuideNode,
	UserAchievement,
	UserFavorite,
	UserProgress,
)
from apps.wiki.services.stage import StageService

from .permissions import PermissionsService


class ProfileService:

	LEVELS = [
		(0, 1),
		(100, 2),
		(250, 3),
		(500, 4),
		(1000, 5),
		(2000, 6),
	]
	
	@staticmethod
	def get_profile(user: CustomUser, profile_user: CustomUser):
		stats = ProfileService.get_user_statistics(profile_user)
		group_style = ProfileService.get_user_group_style(profile_user)

		return {
			"profile_user": profile_user,
			"is_own_profile": user == profile_user,

			"completed_nodes": stats["completed_nodes"],
			"total_nodes": stats["total_nodes"],
			"progress_percent": stats["progress_percent"],

			"favorites_count": stats["favorites_count"],

			"current_stage": stats["current_stage"],

			"user_points": stats["points"],
			"user_level": stats["level"],
    		"level_progress": stats["level_progress"],

			"user_group": group_style["name"],
			"user_group_color": group_style["color"],
			"user_group_style": group_style,
			"user_group_icon_svg": group_style.get("icon_svg"),

			"game_achievements": stats["game_achievements"],
			"secret_achievements": stats["secret_achievements"],
			"site_achievements": stats["site_achievements"],

			"unlocked_count": stats["unlocked_count"],
			"total_achievements": stats["total_achievements"],

			"online_status": ProfileService.get_online_status(profile_user),

			"can_edit_profile": (
				user == profile_user or user.is_staff
			),
		}

	@staticmethod
	def get_user_statistics(user: CustomUser):
		completed_nodes = (
			UserProgress.objects
			.filter(user=user)
			.count()
		)

		total_nodes = (
			GuideNode.objects
			.filter(is_published=True)
			.count()
		)

		progress_percent = (
			round(completed_nodes / total_nodes * 100, 1)
			if total_nodes
			else 0
		)

		favorites_count = (
			UserFavorite.objects
			.filter(user=user)
			.count()
		)

		unlocked_ids = set(
			UserAchievement.objects
			.filter(user=user)
			.values_list("achievement_id", flat=True)
		)

		all_achievements = Achievement.objects.all()

		def prepare(queryset):
			result = []

			for achievement in queryset:
				achievement.unlocked = achievement.id in unlocked_ids
				result.append(achievement)

			return result

		game = prepare(
			all_achievements.filter(type="game_normal")
		)

		secret = prepare(
			all_achievements.filter(type="game_secret")
		)

		site = prepare(
			all_achievements.filter(type="site")
		)

		points = (
			UserAchievement.objects
			.filter(user=user)
			.aggregate(total=Sum("achievement__points"))
			["total"]
			or 0
		)

		level_progress = ProfileService.get_level_progress(points)

		return {
			"completed_nodes": completed_nodes,
			"total_nodes": total_nodes,
			"progress_percent": progress_percent,

			"favorites_count": favorites_count,

			"current_stage": StageService.get_current_stage(user),

			"points": points,
			"level": level_progress["level"],
			"level_progress": level_progress,

			"game_achievements": game,
			"secret_achievements": secret,
			"site_achievements": site,

			"unlocked_count": len(unlocked_ids),
			"total_achievements": all_achievements.count(),
		}

	@staticmethod
	def get_user_group_style(user: CustomUser):
		"""
		Единый источник данных о визуальном стиле группы.
		"""

		if user.is_banned:
			return {
				"color": "#ff3b3b",
				"gradient": None,
				"animation": None,
				"icon_svg": None,
				"name": "Заблокирован",
			}

		if user.group:
			group = user.group

			return {
				"color": group.color,
				"gradient": (
					group.css_gradient
					if group.has_gradient
					else None
				),
				"animation": (
					f"profile-gradient-shift "
					f"{group.animation_duration}s ease infinite"
					if group.has_gradient
					else None
				),
				"icon_svg": (
					group.icon.svg_code
					if group.icon
					else None
				),
				"name": group.name,
			}

		if user.is_superuser:
			return {
				"color": "#ffd700",
				"gradient": (
					"linear-gradient("
					"90deg, "
					"#ffd700, "
					"#ff8c00, "
					"#ffd700"
					")"
				),
				"animation": "profile-gradient-shift 3s ease infinite",
				"icon_svg": "⭐",
				"name": "Администратор",
			}

		if user.is_staff:
			return {
				"color": "#1e90ff",
				"gradient": None,
				"animation": None,
				"icon_svg": None,
				"name": "Модератор",
			}


		return {
			"color": "#808080",
			"gradient": None,
			"animation": None,
			"icon_svg": None,
			"name": "Пользователь",
		}

	@staticmethod
	def get_user_group(user: CustomUser) -> str:
		return ProfileService.get_user_group_style(user)["name"]

	@staticmethod
	def get_user_group_icon(user: CustomUser):
		if user.is_banned:
			return None

		if user.group:
			return user.group.icon

		return None

	@classmethod
	def get_level_progress(cls, points: int) -> dict:
		"""
		Возвращает текущий уровень и прогресс до следующего.
		"""

		current_level = cls.LEVELS[0][1]
		current_required = cls.LEVELS[0][0]

		next_level = None
		next_required = None

		for index, (required, level) in enumerate(cls.LEVELS):
			if points >= required:
				current_level = level
				current_required = required

				if index + 1 < len(cls.LEVELS):
					next_required, next_level = cls.LEVELS[index + 1]
				else:
					next_required = None
					next_level = None

		# Максимальный уровень
		if next_required is None:
			return {
				"level": current_level,
				"points": points,
				"current_level_points": current_required,
				"next_level": None,
				"next_level_points": None,
				"progress_points": 0,
				"required_points": 0,
				"progress_percent": 100,
				"is_max_level": True,
			}

		level_range = next_required - current_required
		progress_points = points - current_required

		progress_percent = round(
			progress_points / level_range * 100,
			1
		)

		return {
			"level": current_level,
			"points": points,
			"current_level_points": current_required,
			"next_level": next_level,
			"next_level_points": next_required,
			"progress_points": progress_points,
			"required_points": level_range,
			"progress_percent": progress_percent,
			"is_max_level": False,
		}

	@classmethod
	def calculate_level(cls, points: int) -> int:
		return cls.get_level_progress(points)["level"]

	@staticmethod
	def get_online_status(user: CustomUser):
		from apps.core.services.online import OnlineService

		return OnlineService.get_status(user)

	@staticmethod
	def get_permissions(user: CustomUser) -> dict:
		return {
			"can_edit_nodes": (
				PermissionsService.can_edit_node(user)
			),
			"can_manage_users": (
				PermissionsService.can_manage_users(user)
			),
		}