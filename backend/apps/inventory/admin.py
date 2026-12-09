
from django.contrib import admin

from .models import BloodUnit, Donation


@admin.register(BloodUnit)
class BloodUnitAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "blood_group",
        "component",
        "volume_ml",
        "status",
        "collected_on",
        "expires_on",
    )
    list_filter = (
        "blood_group",
        "component",
        "status",
    )
    search_fields = (
        "donor__user__full_name",
        "donor__user__email",
    )
    readonly_fields = ("created_at", "updated_at")


@admin.register(Donation)
class DonationAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "donor",
        "unit",
        "donated_on",
    )
    list_filter = ("donated_on",)
    search_fields = ("donor__user__full_name",)
    readonly_fields = ("created_at",)
