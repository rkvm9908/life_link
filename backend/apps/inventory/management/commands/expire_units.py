
from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.inventory.models import BloodUnit, BloodUnitStatus


class Command(BaseCommand):
    help = "Mark expired blood units as expired."

    def handle(self, *args, **options):
        today = timezone.localdate()

        updated = BloodUnit.objects.filter(
            status__in=[
                BloodUnitStatus.AVAILABLE,
                BloodUnitStatus.RESERVED,
            ],
            expires_on__lt=today,
        ).update(
            status=BloodUnitStatus.EXPIRED,
        )

        self.stdout.write(
            self.style.SUCCESS(
                f"Marked {updated} blood unit(s) as expired."
            )
        )
