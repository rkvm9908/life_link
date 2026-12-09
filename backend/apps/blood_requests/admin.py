from django.contrib import admin

from .models import (
    BloodRequest,
    BloodRequestAllocation,
    BloodRequestEvent,
)


class BloodRequestAllocationInline(admin.TabularInline):
    model = BloodRequestAllocation
    extra = 0
    can_delete = False
    readonly_fields = (
        "blood_unit",
        "allocated_volume_ml",
        "created_at",
    )


class BloodRequestEventInline(admin.TabularInline):
    model = BloodRequestEvent
    extra = 0
    can_delete = False
    readonly_fields = (
        "actor",
        "action",
        "note",
        "created_at",
    )


@admin.register(BloodRequest)
class BloodRequestAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "requested_by",
        "hospital",
        "blood_group",
        "component",
        "requested_volume_ml",
        "fulfilled_volume_ml",
        "urgency",
        "status",
        "required_by",
    )
    list_filter = (
        "status",
        "urgency",
        "blood_group",
        "component",
    )
    search_fields = (
        "requested_by__email",
        "requested_by__full_name",
        "hospital__name",
    )
    readonly_fields = (
        "requested_by",
        "fulfilled_volume_ml",
        "reviewed_by",
        "reviewed_at",
        "fulfilled_at",
        "created_at",
        "updated_at",
    )
    inlines = [
        BloodRequestAllocationInline,
        BloodRequestEventInline,
    ]


@admin.register(BloodRequestAllocation)
class BloodRequestAllocationAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "blood_request",
        "blood_unit",
        "allocated_volume_ml",
        "created_at",
    )
    readonly_fields = (
        "blood_request",
        "blood_unit",
        "allocated_volume_ml",
        "created_at",
    )


@admin.register(BloodRequestEvent)
class BloodRequestEventAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "blood_request",
        "actor",
        "action",
        "created_at",
    )
    list_filter = ("action",)
    readonly_fields = (
        "blood_request",
        "actor",
        "action",
        "note",
        "created_at",
    )