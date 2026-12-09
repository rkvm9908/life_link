from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.db.models import F, Q
from apps.donors.models import BloodGroup
from apps.inventory.models import BloodComponent

class BloodRequestUrgency(models.TextChoices):
    ROUTINE = "routine", "Routine"
    URGENT = "urgent", "Urgent"
    EMERGENCY = "emergency", "Emergency"


class BloodRequestStatus(models.TextChoices):
    PENDING = "pending", "Pending"
    APPROVED = "approved", "Approved"
    REJECTED = "rejected", "Rejected"
    PARTIALLY_FULFILLED = "partially_fulfilled", "Partially Fulfilled"
    FULFILLED = "fulfilled", "Fulfilled"
    CANCELLED = "cancelled", "Cancelled"


class BloodRequestEventAction(models.TextChoices):
    CREATED = "created", "Created"
    APPROVED = "approved", "Approved"
    REJECTED = "rejected", "Rejected"
    CANCELLED = "cancelled", "Cancelled"
    PARTIALLY_FULFILLED = "partially_fulfilled", "Partially Fulfilled"
    FULFILLED = "fulfilled", "Fulfilled"


class BloodRequest(models.Model):
    requested_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="blood_requests",
    )
    hospital = models.ForeignKey(
        "hospitals.Hospital",
        on_delete=models.PROTECT,
        related_name="blood_requests",
    )
    blood_group = models.CharField(
        max_length=3,
        choices=BloodGroup.choices,
    )
    component = models.CharField(
        max_length=20,
        choices=BloodComponent.choices,
    )

    requested_volume_ml = models.PositiveIntegerField(
        validators=[MinValueValidator(1)],
    )
    fulfilled_volume_ml = models.PositiveIntegerField(default=0)

    urgency = models.CharField(
        max_length=20,
        choices=BloodRequestUrgency.choices,
        default=BloodRequestUrgency.ROUTINE,
    )
    required_by = models.DateField()

    status = models.CharField(
        max_length=30,
        choices=BloodRequestStatus.choices,
        default=BloodRequestStatus.PENDING,
        db_index=True,
    )

    reason = models.TextField(blank=True)
    rejection_reason = models.TextField(blank=True)

    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_blood_requests",
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)
    fulfilled_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["required_by", "-created_at"]
        indexes = [
            models.Index(
                fields=["status", "required_by"],
                name="blood_req_status_date_idx",
            ),
            models.Index(
                fields=["hospital", "status"],
                name="blood_req_hospital_idx",
            ),
        ]
        constraints = [
            models.CheckConstraint(
                condition=Q(requested_volume_ml__gt=0),
                name="blood_req_volume_positive",
            ),
            models.CheckConstraint(
                condition=Q(fulfilled_volume_ml__lte=F("requested_volume_ml")),
                name="blood_req_fulfilled_lte_requested",
            ),
        ]

    def __str__(self):
        return (
            f"Request #{self.pk} - "
            f"{self.blood_group} {self.component}"
        )


class BloodRequestAllocation(models.Model):
    blood_request = models.ForeignKey(
        BloodRequest,
        on_delete=models.PROTECT,
        related_name="allocations",
    )
    blood_unit = models.OneToOneField(
        "inventory.BloodUnit",
        on_delete=models.PROTECT,
        related_name="request_allocation",
    )
    allocated_volume_ml = models.PositiveIntegerField(
        validators=[MinValueValidator(1)],
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at", "id"]
        constraints = [
            models.CheckConstraint(
                condition=Q(allocated_volume_ml__gt=0),
                name="blood_alloc_volume_positive",
            ),
        ]

    def __str__(self):
        return (
            f"Request #{self.blood_request_id} - "
            f"Unit #{self.blood_unit_id}"
        )


class BloodRequestEvent(models.Model):
    blood_request = models.ForeignKey(
        BloodRequest,
        on_delete=models.PROTECT,
        related_name="events",
    )
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="blood_request_events",
    )
    action = models.CharField(
        max_length=30,
        choices=BloodRequestEventAction.choices,
    )
    note = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at", "id"]

    def __str__(self):
        return (
            f"Request #{self.blood_request_id} - "
            f"{self.action}"
        )