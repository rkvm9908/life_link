
"""
LifeLink demo data seeder.

Run from the backend directory:
    python seed_demo_data.py

Creates demo users, donor/recipient profiles, hospitals,
blood inventory, donation history, blood requests, events
and audit logs.

Safe to re-run: it does not delete existing records.
"""

import os
from datetime import timedelta

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.dev")

import django

django.setup()

from django.conf import settings
from django.contrib.contenttypes.models import ContentType
from django.db import transaction
from django.utils import timezone

from apps.accounts.models import User, Role
from apps.donors.models import DonorProfile, BloodGroup
from apps.recipients.models import RecipientProfile
from apps.hospitals.models import Hospital
from apps.inventory.models import (
    BloodUnit,
    BloodComponent,
    BloodUnitStatus,
    Donation,
)
from apps.blood_requests.models import (
    BloodRequest,
    BloodRequestStatus,
    BloodRequestUrgency,
    BloodRequestEvent,
    BloodRequestEventAction,
)
from apps.core.models import AuditLog


DEMO_PASSWORD = "LifeLinkDemo@123"

TODAY = timezone.localdate()
NOW = timezone.now()


def ensure_user(email, full_name, phone, role):
    """Create a demo user once, or update its basic profile."""

    user = User.objects.filter(email=email).first()

    if user is None:
        user = User.objects.create_user(
            email=email,
            password=DEMO_PASSWORD,
            full_name=full_name,
            phone=phone,
            role=role,
            is_active=True,
        )
        print(f"  Created user: {email}")
    else:
        user.full_name = full_name
        user.phone = phone
        user.role = role
        user.is_active = True
        user.save(
            update_fields=[
                "full_name",
                "phone",
                "role",
                "is_active",
            ]
        )

    if role == Role.ADMIN:
        user.is_staff = True
        user.is_superuser = True
        user.save(update_fields=["is_staff", "is_superuser"])

    return user


def create_audit_log(actor, action, obj):
    content_type = ContentType.objects.get_for_model(obj)

    AuditLog.objects.get_or_create(
        actor=actor,
        action=action,
        content_type=content_type,
        object_id=str(obj.pk),
    )


def seed_data():
    print("\nStarting LifeLink demo data seeding...\n")

    # -------------------------------------------------
    # 1. ADMIN ACCOUNT
    # -------------------------------------------------

    admin = ensure_user(
        "admin@lifelink.demo",
        "LifeLink Administrator",
        "9000010001",
        Role.ADMIN,
    )

    # -------------------------------------------------
    # 2. STAFF ACCOUNTS
    # -------------------------------------------------

    staff_users = []

    staff_details = [
        ("staff1@lifelink.demo", "Arun Kumar", "9000010002"),
        ("staff2@lifelink.demo", "Priya Devi", "9000010003"),
    ]

    for email, name, phone in staff_details:
        staff_users.append(
            ensure_user(email, name, phone, Role.STAFF)
        )

    inventory_creator = staff_users[0]

    # -------------------------------------------------
    # 3. DONOR ACCOUNTS + DONOR PROFILES
    # -------------------------------------------------

    donor_details = [
        ("Karthik Raj", "A+", 28, 65, "Krishnagiri", "635001"),
        ("Meena Lakshmi", "A-", 31, 58, "Hosur", "635109"),
        ("Vijay Kumar", "B+", 26, 70, "Salem", "636001"),
        ("Divya S", "B-", 29, 60, "Dharmapuri", "636701"),
        ("Suresh Babu", "AB+", 35, 75, "Vellore", "632001"),
        ("Nithya R", "AB-", 24, 55, "Chennai", "600001"),
        ("Aravind M", "O+", 32, 68, "Bengaluru", "560001"),
        ("Kavitha P", "O-", 27, 56, "Tiruvannamalai", "606601"),
        ("Prakash G", "O+", 39, 72, "Erode", "638001"),
        ("Sandhiya K", "A+", 23, 54, "Namakkal", "637001"),
    ]

    donors = []

    for index, details in enumerate(donor_details, start=1):
        name, group, age, weight, city, pincode = details

        user = ensure_user(
            f"donor{index:02d}@lifelink.demo",
            name,
            f"900002{index:04d}",
            Role.DONOR,
        )

        last_donation = (
            TODAY - timedelta(days=130 + index)
            if index <= 8
            else None
        )

        profile, _ = DonorProfile.objects.update_or_create(
            user=user,
            defaults={
                "blood_group": group,
                "date_of_birth": TODAY - timedelta(days=365 * age),
                "weight_kg": weight,
                "city": city,
                "pincode": pincode,
                "last_donation_date": last_donation,
                "is_available": True,
            },
        )

        donors.append(profile)

    donor_by_group = {}

    for donor in donors:
        donor_by_group.setdefault(donor.blood_group, donor)

    # -------------------------------------------------
    # 4. RECIPIENT ACCOUNTS + PROFILES
    # -------------------------------------------------

    recipient_details = [
        ("Ramesh T", "Krishnagiri", "635001"),
        ("Anitha M", "Hosur", "635109"),
        ("Mohan Raj", "Salem", "636001"),
        ("Revathi S", "Dharmapuri", "636701"),
        ("Sanjay K", "Vellore", "632001"),
        ("Lakshmi P", "Chennai", "600001"),
        ("Gokul R", "Bengaluru", "560001"),
        ("Janani V", "Tiruvannamalai", "606601"),
        ("Manoj B", "Erode", "638001"),
        ("Harini D", "Namakkal", "637001"),
    ]

    recipients = []

    for index, details in enumerate(recipient_details, start=1):
        name, city, pincode = details

        user = ensure_user(
            f"recipient{index:02d}@lifelink.demo",
            name,
            f"900003{index:04d}",
            Role.RECIPIENT,
        )

        profile, _ = RecipientProfile.objects.update_or_create(
            user=user,
            defaults={
                "date_of_birth": TODAY - timedelta(days=365 * (25 + index)),
                "address": f"{index}, Main Road, {city}",
                "city": city,
                "pincode": pincode,
            },
        )

        recipients.append(profile)

    # -------------------------------------------------
    # 5. HOSPITALS
    # -------------------------------------------------

    hospital_details = [
        (
            "Krishnagiri Government Hospital",
            "Government Hospital Road",
            "Krishnagiri",
            "635001",
            "Dr. Rajesh",
            "9000040001",
            "krishnagiri@lifelink.demo",
        ),
        (
            "Hosur City Hospital",
            "Bagalur Road",
            "Hosur",
            "635109",
            "Dr. Priya",
            "9000040002",
            "hosur@lifelink.demo",
        ),
        (
            "Salem Medical Centre",
            "Five Roads",
            "Salem",
            "636001",
            "Dr. Kumar",
            "9000040003",
            "salem@lifelink.demo",
        ),
        (
            "Dharmapuri Care Hospital",
            "Nethaji Bypass Road",
            "Dharmapuri",
            "636701",
            "Dr. Meena",
            "9000040004",
            "dharmapuri@lifelink.demo",
        ),
        (
            "Vellore Health Centre",
            "Katpadi Road",
            "Vellore",
            "632001",
            "Dr. Anand",
            "9000040005",
            "vellore@lifelink.demo",
        ),
    ]

    hospitals = []

    for details in hospital_details:
        (
            name,
            address,
            city,
            pincode,
            contact_person,
            phone,
            email,
        ) = details

        hospital, _ = Hospital.objects.update_or_create(
            name=name,
            defaults={
                "address": address,
                "city": city,
                "pincode": pincode,
                "contact_person": contact_person,
                "phone": phone,
                "email": email,
                "is_active": True,
                "created_by": inventory_creator,
            },
        )

        hospitals.append(hospital)

    # -------------------------------------------------
    # 6. HISTORICAL DONATIONS
    # -------------------------------------------------

    historical_units = []

    for index, donor in enumerate(donors[:8]):
        donated_on = TODAY - timedelta(days=130 + index)

        unit, _ = BloodUnit.objects.get_or_create(
            blood_group=donor.blood_group,
            component=BloodComponent.WHOLE_BLOOD,
            volume_ml=450,
            collected_on=donated_on,
            donor=donor,
            created_by=inventory_creator,
            status=BloodUnitStatus.EXPIRED,
            defaults={
                "expires_on": donated_on + timedelta(days=35),
            },
        )

        Donation.objects.get_or_create(
            unit=unit,
            defaults={
                "donor": donor,
                "donated_on": donated_on,
            },
        )

        historical_units.append(unit)

    # -------------------------------------------------
    # 7. CURRENT BLOOD INVENTORY
    # -------------------------------------------------

    current_units = []

    for group in BloodGroup.values:
        donor = donor_by_group[group]

        # One Whole Blood unit for each blood group.
        whole_blood, _ = BloodUnit.objects.get_or_create(
            blood_group=group,
            component=BloodComponent.WHOLE_BLOOD,
            volume_ml=450,
            collected_on=TODAY - timedelta(days=3),
            donor=donor,
            created_by=inventory_creator,
            status=BloodUnitStatus.AVAILABLE,
        )

        current_units.append(whole_blood)

        # One RBC unit for each blood group.
        rbc, _ = BloodUnit.objects.get_or_create(
            blood_group=group,
            component=BloodComponent.RBC,
            volume_ml=300,
            collected_on=TODAY - timedelta(days=2),
            donor=donor,
            created_by=inventory_creator,
            status=BloodUnitStatus.AVAILABLE,
        )

        current_units.append(rbc)

    # Add two platelet units that will expire soon.
    for group in ("A+", "O+"):
        platelet, _ = BloodUnit.objects.get_or_create(
            blood_group=group,
            component=BloodComponent.PLATELETS,
            volume_ml=250,
            collected_on=TODAY - timedelta(days=3),
            donor=donor_by_group[group],
            created_by=inventory_creator,
            status=BloodUnitStatus.AVAILABLE,
        )

        current_units.append(platelet)

    # -------------------------------------------------
    # 8. BLOOD REQUESTS + REQUEST TIMELINE EVENTS
    # -------------------------------------------------

    request_statuses = [
        BloodRequestStatus.PENDING,
        BloodRequestStatus.APPROVED,
        BloodRequestStatus.APPROVED,
        BloodRequestStatus.REJECTED,
        BloodRequestStatus.PENDING,
        BloodRequestStatus.CANCELLED,
        BloodRequestStatus.PENDING,
        BloodRequestStatus.REJECTED,
        BloodRequestStatus.APPROVED,
        BloodRequestStatus.PENDING,
    ]

    blood_groups = list(BloodGroup.values)

    components = [
        BloodComponent.RBC,
        BloodComponent.WHOLE_BLOOD,
        BloodComponent.RBC,
        BloodComponent.PLASMA,
        BloodComponent.PLATELETS,
    ]

    requests = []

    for index in range(10):
        recipient_user = recipients[index].user
        hospital = hospitals[index % len(hospitals)]
        status = request_statuses[index]

        required_by = TODAY + timedelta(days=index + 1)
        group = blood_groups[index % len(blood_groups)]
        component = components[index % len(components)]

        reason = f"DEMO-REQUEST-{index + 1:02d}: Sample medical requirement."

        reviewed_by = (
            inventory_creator
            if status in (
                BloodRequestStatus.APPROVED,
                BloodRequestStatus.REJECTED,
            )
            else None
        )

        request, _ = BloodRequest.objects.get_or_create(
            requested_by=recipient_user,
            hospital=hospital,
            blood_group=group,
            component=component,
            requested_volume_ml=450 + (index * 50),
            required_by=required_by,
            reason=reason,
            defaults={
                "status": status,
                "reviewed_by": reviewed_by,
                "reviewed_at": NOW if reviewed_by else None,
                "rejection_reason": (
                    "Demo rejection reason."
                    if status == BloodRequestStatus.REJECTED
                    else ""
                ),
                "urgency": (
                    BloodRequestUrgency.EMERGENCY
                    if index in (2, 7)
                    else BloodRequestUrgency.URGENT
                    if index in (1, 5)
                    else BloodRequestUrgency.ROUTINE
                ),
            },
        )

        # Keep the demo request status consistent on re-runs.
        request.status = status
        request.reviewed_by = reviewed_by
        request.reviewed_at = NOW if reviewed_by else None
        request.rejection_reason = (
            "Demo rejection reason."
            if status == BloodRequestStatus.REJECTED
            else ""
        )
        request.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "rejection_reason",
                "updated_at",
            ]
        )

        requests.append(request)

        BloodRequestEvent.objects.get_or_create(
            blood_request=request,
            action=BloodRequestEventAction.CREATED,
            defaults={
                "actor": recipient_user,
                "note": "Demo blood request created.",
            },
        )

        if status != BloodRequestStatus.PENDING:
            event_actor = reviewed_by or recipient_user

            BloodRequestEvent.objects.get_or_create(
                blood_request=request,
                action=status,
                defaults={
                    "actor": event_actor,
                    "note": f"Demo request status: {status}.",
                },
            )

    # -------------------------------------------------
    # 9. AUDIT LOGS
    # -------------------------------------------------

    for hospital in hospitals:
        create_audit_log(
            inventory_creator,
            "demo.hospital.created",
            hospital,
        )

    for unit in current_units:
        create_audit_log(
            inventory_creator,
            "demo.inventory.created",
            unit,
        )

    for request in requests:
        create_audit_log(
            inventory_creator,
            "demo.blood_request.created",
            request,
        )

    # -------------------------------------------------
    # 10. SUMMARY
    # -------------------------------------------------

    print("\n" + "=" * 52)
    print("LIFELINK DEMO DATA SUMMARY")
    print("=" * 52)

    print(f"Users:             {User.objects.count()}")
    print(f"Donor profiles:    {DonorProfile.objects.count()}")
    print(f"Recipient profiles:{RecipientProfile.objects.count()}")
    print(f"Hospitals:         {Hospital.objects.count()}")
    print(f"Blood units:       {BloodUnit.objects.count()}")
    print(f"Donations:         {Donation.objects.count()}")
    print(f"Blood requests:    {BloodRequest.objects.count()}")
    print(f"Request events:    {BloodRequestEvent.objects.count()}")
    print(f"Audit logs:        {AuditLog.objects.count()}")

    print("\nDEMO LOGIN")
    print("-" * 52)
    print("Admin:     admin@lifelink.demo")
    print("Staff:     staff1@lifelink.demo")
    print("Donor:     donor01@lifelink.demo")
    print("Recipient: recipient01@lifelink.demo")
    print(f"Password:  {DEMO_PASSWORD}")

    print("\nDemo data seeding completed successfully!")
    print("All sample data is fictional and for testing only.")
    print("=" * 52)


if __name__ == "__main__":
    database = settings.DATABASES["default"]

    print("\nLifeLink Demo Data Seeder")
    print("-------------------------")
    print(f"Database engine: {database['ENGINE']}")
    print(f"Database name:   {database.get('NAME', '')}")

    if database.get("HOST"):
        print(f"Database host:   {database['HOST']}")

    print("\nWARNING: This will INSERT demo records into the database above.")
    print("It will NOT delete existing records.")

    confirmation = input("\nType YES to continue: ").strip()

    if confirmation != "YES":
        print("Cancelled. No records were added.")
    else:
        with transaction.atomic():
            seed_data()
