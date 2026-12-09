
from django.contrib import admin

from .models import DonorProfile


@admin.register(DonorProfile)
class DonorProfileAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "blood_group",
        "city",
        "weight_kg",
        "is_available",
    )
    list_filter = ("blood_group", "city", "is_available")
    search_fields = ("user__full_name", "user__email", "pincode")
    readonly_fields = ("created_at", "updated_at")
