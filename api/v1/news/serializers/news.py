from rest_framework import serializers
from apps.news.models import NewsCategory, NewsPost

class NewsCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsCategory
        fields = ['id', 'name', 'slug', 'description', 'order']

class NewsPostSerializer(serializers.ModelSerializer):
    author = serializers.SerializerMethodField()
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = NewsPost
        fields = [
            'id', 'title', 'slug', 'content', 'author_type',
            'author_user', 'author_name', 'author', 'category',
            'category_name', 'is_published', 'created_at', 'updated_at'
        ]
        read_only_fields = ['author', 'category_name', 'created_at', 'updated_at']

    def get_author(self, obj):
        if obj.author_type == 'user' and obj.author_user:
            return obj.author_user.username
        return obj.author_name