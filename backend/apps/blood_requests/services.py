from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError
from apps.core.services import log_audit_event
from apps.inventory.models import BloodUnit, BloodUnitStatus

from .models import (
    BloodRequest,
    BloodRequestAllocation,
    BloodRequestEvent,
    BloodRequestStatus,
)
from django.db.models import Case, IntegerField, Value, When

from apps.inventory.compatibility import can_receive_from
from apps.inventory.models import BloodComponent

@transaction.atomic
def approve_request(*, request_id, actor):
    blood_request = (
        BloodRequest.objects
        .select_for_update()
        .get(pk=request_id)
    )

    if blood_request.status != BloodRequestStatus.PENDING:
        raise ValidationError({
            "status": "Only pending requests can be approved."
        })

    blood_request.status = BloodRequestStatus.APPROVED
    blood_request.reviewed_by = actor
    blood_request.reviewed_at = timezone.now()
    blood_request.save(
        update_fields=[
            "status",
            "reviewed_by",
            "reviewed_at",
            "updated_at",
        ]
    )

    BloodRequestEvent.objects.create(
        blood_request=blood_request,
        actor=actor,
        action="approved",
        note="Request approved.",
    )

    log_audit_event(
        actor=actor,
        action="blood_request.approved",
        target=blood_request,
    )
    return blood_request


@transaction.atomic
def reject_request(*, request_id, actor, reason):
    blood_request = (
        BloodRequest.objects
        .select_for_update()
        .get(pk=request_id)
    )

    if blood_request.status != BloodRequestStatus.PENDING:
        raise ValidationError({
            "status": "Only pending requests can be rejected."
        })

    blood_request.status = BloodRequestStatus.REJECTED
    blood_request.rejection_reason = reason
    blood_request.reviewed_by = actor
    blood_request.reviewed_at = timezone.now()

    blood_request.save(
        update_fields=[
            "status",
            "rejection_reason",
            "reviewed_by",
            "reviewed_at",
            "updated_at",
        ]
    )

    BloodRequestEvent.objects.create(
        blood_request=blood_request,
        actor=actor,
        action="rejected",
        note=reason,
    )
    log_audit_event(
        actor=actor,
        action="blood_request.rejected",
        target=blood_request,
    )
    return blood_request


@transaction.atomic
def cancel_request(*, request_id, actor):
    blood_request = (
        BloodRequest.objects
        .select_for_update()
        .get(pk=request_id)
    )

    if blood_request.requested_by_id != actor.pk:
        raise ValidationError({
            "detail": "You can cancel only your own request."
        })

    if blood_request.status != BloodRequestStatus.PENDING:
        raise ValidationError({
            "status": "Only pending requests can be cancelled."
        })

    blood_request.status = BloodRequestStatus.CANCELLED
    blood_request.save(update_fields=["status", "updated_at"])

    BloodRequestEvent.objects.create(
        blood_request=blood_request,
        actor=actor,
        action="cancelled",
        note="Request cancelled by requester.",
    )

    return blood_request



@transaction.atomic
def fulfil_request(*, request_id, actor):
    blood_request = (
        BloodRequest.objects
        .select_for_update()
        .get(pk=request_id)
    )

    allowed_statuses = (
        BloodRequestStatus.APPROVED,
        BloodRequestStatus.PARTIALLY_FULFILLED,
    )

    if blood_request.status not in allowed_statuses:
        raise ValidationError({
            "status": (
                "Only approved or partially fulfilled requests "
                "can be fulfilled."
            )
        })

    remaining_volume = (
        blood_request.requested_volume_ml
        - blood_request.fulfilled_volume_ml
    )

    today = timezone.localdate()

    # RBC compatibility is different from other blood components.
    # Keep exact matching for components without validated rules.
    if blood_request.component == BloodComponent.RBC:
        compatible_groups = can_receive_from(
            blood_request.blood_group
        )
    else:
        compatible_groups = [blood_request.blood_group]

    available_units = (
        BloodUnit.objects
        .select_for_update()
        .filter(
            blood_group__in=compatible_groups,
            component=blood_request.component,
            status=BloodUnitStatus.AVAILABLE,
            expires_on__gte=today,
        )
        .annotate(
            group_priority=Case(
                When(
                    blood_group=blood_request.blood_group,
                    then=Value(0),
                ),
                default=Value(1),
                output_field=IntegerField(),
            )
        )
        .order_by(
            "group_priority",
            "expires_on",
            "collected_on",
            "pk",
        )
    )

    newly_allocated = 0

    for unit in available_units:
        if unit.volume_ml > remaining_volume:
            continue

        BloodRequestAllocation.objects.create(
            blood_request=blood_request,
            blood_unit=unit,
            allocated_volume_ml=unit.volume_ml,
        )

        unit.status = BloodUnitStatus.USED
        unit.save(update_fields=["status", "updated_at"])

        log_audit_event(
            actor=actor,
            action="inventory.blood_unit.used",
            target=unit,
        )

        newly_allocated += unit.volume_ml
        remaining_volume -= unit.volume_ml

        if remaining_volume == 0:
            break

    if newly_allocated == 0:
        raise ValidationError({
            "stock": (
                "No suitable available blood units found "
                "for the remaining requested volume."
            )
        })

    blood_request.fulfilled_volume_ml += newly_allocated

    if blood_request.fulfilled_volume_ml >= blood_request.requested_volume_ml:
        blood_request.status = BloodRequestStatus.FULFILLED
        blood_request.fulfilled_at = timezone.now()
        event_action = "fulfilled"
        event_note = "Request fully fulfilled."
    else:
        blood_request.status = BloodRequestStatus.PARTIALLY_FULFILLED
        event_action = "partially_fulfilled"
        event_note = (
            f"Partially fulfilled with {newly_allocated} ml."
        )

    blood_request.save(
        update_fields=[
            "fulfilled_volume_ml",
            "status",
            "fulfilled_at",
            "updated_at",
        ]
    )

    BloodRequestEvent.objects.create(
        blood_request=blood_request,
        actor=actor,
        action=event_action,
        note=event_note,
    )

    log_audit_event(
        actor=actor,
        action=f"blood_request.{blood_request.status}",
        target=blood_request,
    )

    return blood_request
