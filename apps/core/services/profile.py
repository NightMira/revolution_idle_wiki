from django.db.models import Sum
from apps.core.models import CustomUser
from apps.wiki.models import UserAchievement, UserProgress, UserFavorite, GuideNode
from .permissions import PermissionsService
from apps.wiki.services.stage import StageService

class ProfileService:
	@staticmethod
	def get_profile(user: CustomUser, profile_user: CustomUser):
		"""Возвращает полный контекст для страницы профиля."""
		stats = ProfileService.get_user_statistics(profile_user)
		group_style = ProfileService.get_user_group_style(profile_user)
		return {
			"profile_user": profile_user,
			"is_own_profile": user == profile_user,
			"completed_nodes": stats["completed_nodes"],
			"total_nodes": stats.get("total_nodes", 0),
			"progress_percent": stats.get("progress_percent", 0),
			"favorites_count": stats["favorites_count"],
			"current_stage": stats["current_stage"],
			"user_level": stats["level"],
			"user_group": stats["group_name"],
			"user_group_style": group_style,
			"user_group_color": group_style['color'],	
			"user_group_icon_svg": group_style.get('icon_svg'),
			"game_achievements": stats["game_achievements"],
			"secret_achievements": stats["secret_achievements"],
			"site_achievements": stats["site_achievements"],
			"unlocked_count": stats["unlocked_count"],
			"total_achievements": stats["total_achievements"],
		}

	@staticmethod
	def get_user_statistics(user: CustomUser):
		"""Собирает всю игровую статистику пользователя."""
		from apps.wiki.models import Achievement, UserAchievement

		# Прогресс по нодам
		completed_nodes = UserProgress.objects.filter(user=user).count()
		total_nodes = GuideNode.objects.filter(is_published=True).count()
		progress_percent = round(completed_nodes / total_nodes * 100, 1) if total_nodes else 0

		# Избранное
		favorites_count = UserFavorite.objects.filter(user=user).count()

		# Достижения
		unlocked_ids = set(
			UserAchievement.objects.filter(user=user).values_list("achievement_id", flat=True)
		)
		all_achievements = Achievement.objects.all()

		def prepare(queryset):
			result = []
			for a in queryset:
				a.unlocked = a.id in unlocked_ids
				result.append(a)
			return result

		game = prepare(all_achievements.filter(type="game_normal"))
		secret = prepare(all_achievements.filter(type="game_secret"))
		site = prepare(all_achievements.filter(type="site"))

		# Уровень и очки
		points = UserAchievement.objects.filter(user=user).aggregate(
			total=Sum("achievement__points")
		)["total"] or 0
		level = ProfileService.calculate_level(points)

		# Группа, цвет, иконка
		group_name = ProfileService.get_user_group(user)
		group_color = ProfileService.get_user_group_style(user)
		group_icon = ProfileService.get_user_group_icon(user)

		return {
			"completed_nodes": completed_nodes,
			"total_nodes": total_nodes,
			"progress_percent": progress_percent,
			"favorites_count": favorites_count,
			"current_stage": StageService.get_current_stage(user),
			"points": points,
			"level": level,
			"group_name": group_name,
			"group_color": group_color,
			"group_icon": group_icon,
			"game_achievements": game,
			"secret_achievements": secret,
			"site_achievements": site,
			"unlocked_count": len(unlocked_ids),
			"total_achievements": all_achievements.count(),
		}

	@staticmethod
	def get_user_group_style(user):
		if user.is_banned:
			return {
				"color": "#ff0000",
				"gradient": None,
				"animation": None,
				"icon_svg": None,
				"name": "Заблокирован"
			}
		if user.group:
			group = user.group
			return {
				"color": group.color,
				"gradient": group.css_gradient if group.has_gradient else None,
				"animation": f"gradient-shift {group.animation_duration}s ease infinite" if group.has_gradient else None,
				"icon_svg": group.icon.svg_code if group.icon else None,
				"name": group.name
			}
		if user.is_superuser:
			return {
				"color": "#ffd700",
				"gradient": "linear-gradient(90deg, #ffd700, #ff8c00, #ffd700)",
				"animation": "gradient-shift 3s ease infinite",
				"icon_svg": "⭐",
				"name": "Администратор"
			}
		if user.is_staff:
			return {
				"color": "#1e90ff",
				"gradient": None,
				"animation": None,
				"icon_svg": None,
				"name": "Модератор"
			}
		return {
			"color": "#808080",
			"gradient": None,
			"animation": None,
			"icon_svg": None,
			"name": "Пользователь"
		}

	@staticmethod
	def calculate_level(points: int) -> int:
		"""Вычисление уровня на основе очков."""
		levels = [
			(0, 1),
			(100, 2),
			(250, 3),
			(500, 4),
			(1000, 5),
			(2000, 6),
		]
		level = 1
		for req, lvl in levels:
			if points >= req:
				level = lvl
		return level

	@staticmethod
	def get_user_group(user: CustomUser) -> str:
		"""Строковое представление группы пользователя."""
		if user.is_banned:
			return "Заблокирован"
		if user.group:
			return user.group.name
		if user.is_superuser:
			return "Администратор"
		if user.is_staff:
			return "Модератор"
		return "Пользователь"

	@staticmethod
	def get_user_group_icon(user: CustomUser):
		"""Иконка группы (если есть)."""
		if user.is_banned:
			return None
		if user.group:
			return user.group.icon
		return None

	@staticmethod
	def get_permissions(user: CustomUser) -> dict:
		"""Словарь с правами пользователя для frontend."""
		return {
			"can_edit_nodes": PermissionsService.can_edit_node(user),
			# "can_delete_posts": PermissionsService.can_delete_post(user),
			"can_manage_users": PermissionsService.can_manage_users(user),
		}