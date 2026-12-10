from django.urls import path

from .views import RecipientMeView

urlpatterns = [
    path("me/", RecipientMeView.as_view(), name="recipient-me"),
]