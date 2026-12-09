
from datetime import timedelta

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from apps.donors.models import DonorProfile
from .models import BloodUnit, Donation


def _age_on_date(birth_date, on_date):
    return (
        on_date.year
        - birth_date.year
        - ((on_date.month, on_date.day) < (birth_date.month, birth_date.day))
    )


@transaction.atomic
def record_donation(
    *,
    donor_id,
    component,
    volume_ml,
    created_by,
    donated_on=None,
):
    donated_on = donated_on or timezone.localdate()
    today = timezone.localdate()

    if donated_on > today:
        raise ValidationError({
            "donated_on": "Donation date cannot be in the future."
        })

    donor = (
        DonorProfile.objects
        .select_for_update()
        .select_related("user")
        .filter(pk=donor_id)
        .first()
    )

    if donor is None:
        raise ValidationError({"donor": "Donor profile not found."})

    if not donor.is_available:
        raise ValidationError({
            "donor": "Donor is currently unavailable."
        })

    reasons = []

    age = _age_on_date(donor.date_of_birth, donated_on)

    if not 18 <= age <= 65:
        reasons.append("Donor must be between 18 and 65 years old.")

    if donor.weight_kg < 50:
        reasons.append("Donor weight must be at least 50 kg.")

    if donor.last_donation_date:
        if donated_on < donor.last_donation_date:
            reasons.append("Donation date precedes the last donation.")

        elif donated_on < donor.last_donation_date + timedelta(days=90):
            reasons.append("Minimum 90-day donation gap is required.")

    if reasons:
        raise ValidationError({"eligibility": reasons})

    unit = BloodUnit.objects.create(
        blood_group=donor.blood_group,
        component=component,
        volume_ml=volume_ml,
        collected_on=donated_on,
        donor=donor,
        created_by=created_by,
    )

    donation = Donation.objects.create(
        donor=donor,
        unit=unit,
        donated_on=donated_on,
    )

    donor.last_donation_date = donated_on
    donor.save(update_fields=["last_donation_date", "updated_at"])

    return donation
