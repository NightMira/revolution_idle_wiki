from django import forms
from django.contrib.auth import get_user_model

User = get_user_model()

class ProfileUpdateForm(forms.ModelForm):
    class Meta:
        model = User
        fields = [
            "avatar", 
            "email", 
            "steam_id", 
            "discord_id", 
            "google_id", 
            "apple_id", 
            "equipped_frame", 
            "equipped_background", 
            "active_theme"
        ]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for field in self.fields.values():
            field.widget.attrs.update({"class": "form-control"})