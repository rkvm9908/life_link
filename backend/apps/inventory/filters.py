
import django_filters

from .models import BloodUnit


class BloodUnitFilter(django_filters.FilterSet):
    expires_before = django_filters.DateFilter(
        field_name="expires_on",
        lookup_expr="lte",
    )
    expires_after = django_filters.DateFilter(
        field_name="expires_on",
        lookup_expr="gte",
    )

    class Meta:
        model = BloodUnit
        fields = [
            "blood_group",
            "component",
            "status",
            "donor",
        ]
