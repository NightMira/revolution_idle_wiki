from rest_framework import serializers
from wiki.models import Achievement, GuideNode, Orbit, Icon, Category, ProfilePost, UserAchievement

class IconSerializer(serializers.ModelSerializer):
    class Meta:
        model = Icon
        fields = ['id', 'name', 'svg_code']


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug']

class OrbitSerializer(serializers.ModelSerializer):
    class Meta:
        model = Orbit
        fields = ['id', 'name', 'order']

class GuideNodeSerializer(serializers.ModelSerializer):
    orbit = OrbitSerializer(read_only=True)
    children = serializers.SerializerMethodField()

    class Meta:
        model = GuideNode
        fields = [
            'id', 'title', 'slug', 'short_description', 
            'icon', 'full_guide', 'is_published',
            'orbit', 'parent', 'order', 'children'
        ]

    def get_children(self, obj):
        children = obj.children.filter(is_published=True)
        return GuideNodeSerializer(children, many=True).data

class TreeSerializer(serializers.ModelSerializer):
    icon = IconSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    orbit = OrbitSerializer(read_only=True)

    class Meta:
        model = GuideNode
        fields = [
            'id', 'title', 'slug', 'short_description', 'icon',
            'category', 'orbit', 'parent', 'order', 'is_published'
        ]

class AchievementSerializer(serializers.ModelSerializer):
    icon = IconSerializer(read_only=True)
    class Meta:
        model = Achievement
        fields = [
            'id',
            'name',
            'slug',
            'description',
            'icon',
            'type',
            'is_hidden'
        ]

class UserAchievementSerializer(serializers.ModelSerializer):
    achievement = AchievementSerializer(read_only=True)

    class Meta:
        model = UserAchievement
        fields = [
            'id',
            'achievement',
            'unlocked_at'
        ]
        read_only_fields = ['id', 'unlocked_at']

class ProfilePostSerializer(serializers.ModelSerializer):

    author = serializers.CharField(
        source="author.username",
        read_only=True
    )

    avatar = serializers.ImageField(
        source="author.avatar",
        read_only=True
    )

    class Meta:
        model = ProfilePost

        fields = [
            "id",
            "author",
            "avatar",
            "content",
            "created_at",
            "updated_at",
        ]