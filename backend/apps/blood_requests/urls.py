from django.urls import path

from .views import (
    BloodRequestApproveView,
    BloodRequestCancelView,
    BloodRequestDetailView,
    BloodRequestFulfilView,
    BloodRequestListCreateView,
    BloodRequestRejectView,
)

urlpatterns = [
    path(
        "",
        BloodRequestListCreateView.as_view(),
        name="blood-request-list-create",
    ),
    path(
        "<int:pk>/",
        BloodRequestDetailView.as_view(),
        name="blood-request-detail",
    ),
    path(
        "<int:pk>/cancel/",
        BloodRequestCancelView.as_view(),
        name="blood-request-cancel",
    ),
    path(
        "<int:pk>/approve/",
        BloodRequestApproveView.as_view(),
        name="blood-request-approve",
    ),
    path(
        "<int:pk>/reject/",
        BloodRequestRejectView.as_view(),
        name="blood-request-reject",
    ),
    path(
        "<int:pk>/fulfil/",
        BloodRequestFulfilView.as_view(),
        name="blood-request-fulfil",
    ),
]