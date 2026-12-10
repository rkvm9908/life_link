
from django.contrib import admin
from django.urls import include, path

from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
)
from apps.inventory.views import DonationCreateView, CompatibilityView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/", include("apps.core.urls")),
    path("api/v1/auth/", include("apps.accounts.urls")),
    path("api/v1/donors/", include("apps.donors.urls")),
    path("api/v1/inventory/", include("apps.inventory.urls")),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/",SpectacularSwaggerView.as_view(url_name="schema"),name="docs",),
    path("api/v1/donations/",DonationCreateView.as_view(),name="donation-create",),
    path("api/v1/compatibility/",CompatibilityView.as_view(),name="compatibility",),
    path("api/v1/hospitals/", include("apps.hospitals.urls")),
    path("api/v1/blood-requests/",include("apps.blood_requests.urls")),
    path("api/v1/notifications/", include("apps.notifications.urls")),
    path("api/v1/recipients/",include("apps.recipients.urls"),),
]
