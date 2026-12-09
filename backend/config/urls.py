
from django.contrib import admin
from django.urls import include, path

from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
)
from apps.inventory.views import DonationCreateView, CompatibilityView

urlpatterns = [
    path("admin/", admin.site.urls),

    # Core
    path("api/v1/", include("apps.core.urls")),

    # Authentication - existing Step 1
    path("api/v1/auth/", include("apps.accounts.urls")),

    # Step 2
    path("api/v1/donors/", include("apps.donors.urls")),
    path("api/v1/inventory/", include("apps.inventory.urls")),

    # API documentation
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path(
        "api/docs/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="docs",
    ),
    path(
    "api/v1/donations/",
    DonationCreateView.as_view(),
    name="donation-create",
    ),
    path(
        "api/v1/compatibility/",
        CompatibilityView.as_view(),
        name="compatibility",
    ),
]
