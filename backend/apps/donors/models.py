
from datetime import date, timedelta

from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models
from django.utils import timezone


class BloodGroup(models.TextChoices):
    A_POSITIVE = "A+", "A+"
    A_NEGATIVE = "A-", "A-"
    B_POSITIVE = "B+", "B+"
    B_NEGATIVE = "B-", "B-"
    AB_POSITIVE = "AB+", "AB+"
    AB_NEGATIVE = "AB-", "AB-"
    O_POSITIVE = "O+", "O+"
    O_NEGATIVE = "O-", "O-"


class DonorProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="donor_profile",
    )
    blood_group = models.CharField(
        max_length=3,
        choices=BloodGroup.choices,
    )
    date_of_birth = models.DateField()
    weight_kg = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        validators=[
            MinValueValidator(1),
            MaxValueValidator(500),
        ],
    )
    city = models.CharField(max_length=100)
    pincode = models.CharField(max_length=6)
    last_donation_date = models.DateField(null=True, blank=True)
    is_available = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user.full_name} ({self.blood_group})"

    @property
    def age(self):
        today = timezone.localdate()
        born = self.date_of_birth

        return (
            today.year
            - born.year
            - ((today.month, today.day) < (born.month, born.day))
        )

    @property
    def next_eligible_date(self):
        if self.last_donation_date is None:
            return None

        return self.last_donation_date + timedelta(days=90)

    @property
    def ineligible_reasons(self):
        reasons = []

        if not 18 <= self.age <= 65:
            reasons.append("Donor age must be between 18 and 65 years.")

        if self.weight_kg < 50:
            reasons.append("Donor weight must be at least 50 kg.")

        today = timezone.localdate()

        if self.last_donation_date:
            eligible_date = self.next_eligible_date

            if today < eligible_date:
                remaining = (eligible_date - today).days
                reasons.append(
                    f"Minimum 90-day donation gap required. "
                    f"Eligible after {remaining} more day(s)."
                )

        return reasons

    @property
    def is_eligible(self):
        return not self.ineligible_reasons
