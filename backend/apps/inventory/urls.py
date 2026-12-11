
from django.urls import path

from .views import (
    BloodUnitListCreateView,
    BloodUnitUpdateView,
    StockView,
    PublicStockView,
    ExpiringUnitsView,
    DonationCreateView,
    DonorDonationHistoryView,
    CompatibilityView,
)

urlpatterns = [
    path(
        "units/",
        BloodUnitListCreateView.as_view(),
        name="blood-unit-list-create",
    ),
    path(
        "units/<int:pk>/",
        BloodUnitUpdateView.as_view(),
        name="blood-unit-update",
    ),
    path("stock/", StockView.as_view(), name="stock"),
    path(
        "stock/public/",
        PublicStockView.as_view(),
        name="public-stock",
    ),
    path(
        "expiring/",
        ExpiringUnitsView.as_view(),
        name="expiring-units",
    ),
    path(
        "donations/",
        DonationCreateView.as_view(),
        name="donation-create",
    ),
    path(
        "compatibility/",
        CompatibilityView.as_view(),
        name="compatibility",
    ),
    path(
    "donations/mine/",
    DonorDonationHistoryView.as_view(),
    name="donor-donation-history",
),
]
