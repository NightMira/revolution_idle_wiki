# apps/wiki/forms/node.py
from django import forms
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth import get_user_model
from apps.wiki.models import GuideNode

class NodeCreateForm(forms.ModelForm):
    class Meta:
        model = GuideNode
        fields = ["title", "category", "orbit", "parent", "short_description", "full_guide", "icon"]

class NodeUpdateForm(forms.ModelForm):
    class Meta:
        model = GuideNode
        fields = ["title", "category", "orbit", "parent", "short_description", "full_guide", "icon"]