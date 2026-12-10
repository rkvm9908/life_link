from django.contrib.contenttypes.models import ContentType

from .models import AuditLog


def log_audit_event(*, actor, action, target):
    if not actor or not actor.is_authenticated:
        raise ValueError("An authenticated actor is required.")

    if not target or target.pk is None:
        raise ValueError("A saved target object is required.")

    content_type = ContentType.objects.get_for_model(
        target,
        for_concrete_model=False,
    )

    return AuditLog.objects.create(
        actor=actor,
        action=action,
        content_type=content_type,
        object_id=str(target.pk),
    )