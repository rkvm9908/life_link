
from django.urls import path

from .views import DonorMeView, DonorListView, DonorDetailView

urlpatterns = [
    path("me/", DonorMeView.as_view(), name="donor-me"),
    path("", DonorListView.as_view(), name="donor-list"),
    path("<int:pk>/", DonorDetailView.as_view(), name="donor-detail"),
]
