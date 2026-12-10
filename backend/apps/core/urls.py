from django.urls import path

from .views import DashboardAnalyticsView, health

urlpatterns = [
    path("health/", health, name="health"),
    path(
        "analytics/dashboard/",
        DashboardAnalyticsView.as_view(),
        name="dashboard-analytics",
    ),
]