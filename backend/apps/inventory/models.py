
from datetime import timedelta

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone

from apps.accounts.models import User
from apps.donors.models import BloodGroup, DonorProfile


class BloodComponent(models.TextChoices):
    WHOLE_BLOOD = "whole_blood", "Whole Blood"
    RBC = "rbc", "Red Blood Cells"
    PLASMA = "plasma", "Plasma"
    PLATELETS = "platelets", "Platelets"


class BloodUnitStatus(models.TextChoices):
    AVAILABLE = "available", "Available"
    RESERVED = "reserved", "Reserved"
    USED = "used", "Used"
    EXPIRED = "expired", "Expired"
    DISCARDED = "discarded", "Discarded"


DEFAULT_SHELF_LIFE = {
    BloodComponent.WHOLE_BLOOD: 35,
    BloodComponent.RBC: 42,
    BloodComponent.PLASMA: 365,
    BloodComponent.PLATELETS: 5,
}


def get_shelf_life(component):
    configured = getattr(
        settings,
        "BLOOD_COMPONENT_SHELF_LIFE_DAYS",
        {},
    )

    return configured.get(
        component,
        DEFAULT_SHELF_LIFE[component],
    )


class BloodUnit(models.Model):
    blood_group = models.CharField(
        max_length=3,
        choices=BloodGroup.choices,
    )
    component = models.CharField(
        max_length=20,
        choices=BloodComponent.choices,
    )
    volume_ml = models.PositiveIntegerField()

    collected_on = models.DateField(default=timezone.localdate)
    expires_on = models.DateField(blank=True)

    status = models.CharField(
        max_length=20,
        choices=BloodUnitStatus.choices,
        default=BloodUnitStatus.AVAILABLE,
    )

    donor = models.ForeignKey(
        DonorProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="blood_units",
    )

    created_by = models.ForeignKey(
        User,
        on_delete=models.PROTECT,
        related_name="created_blood_units",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["expires_on", "created_at"]
        indexes = [
            models.Index(fields=["status", "expires_on"]),
            models.Index(fields=["blood_group", "status"]),
        ]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(volume_ml__gt=0),
                name="blood_unit_volume_positive",
            ),
        ]

    def __str__(self):
        return (
            f"{self.blood_group} {self.component} "
            f"({self.status})"
        )

    def save(self, *args, **kwargs):
        if not self.expires_on:
            days = get_shelf_life(self.component)
            self.expires_on = self.collected_on + timedelta(days=days)

        super().save(*args, **kwargs)

    def clean(self):
        if self.expires_on and self.collected_on:
            if self.expires_on <= self.collected_on:
                raise ValidationError({
                    "expires_on": "Expiry must be after collection date."
                })


class Donation(models.Model):
    donor = models.ForeignKey(
        DonorProfile,
        on_delete=models.PROTECT,
        related_name="donations",
    )

    unit = models.OneToOneField(
        BloodUnit,
        on_delete=models.PROTECT,
        related_name="donation",
    )

    donated_on = models.DateField(default=timezone.localdate)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-donated_on", "-created_at"]

    def __str__(self):
        return f"Donation #{self.pk} - {self.donor}"
