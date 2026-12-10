
from django.urls import path
from rest_framework.routers import SimpleRouter

from .views import HospitalDirectoryView, HospitalViewSet


urlpatterns = [
    path(
        "directory/",
        HospitalDirectoryView.as_view(),
        name="hospital-directory",
    ),
]

router = SimpleRouter()
router.register("", HospitalViewSet, basename="hospital")

urlpatterns += router.urls
