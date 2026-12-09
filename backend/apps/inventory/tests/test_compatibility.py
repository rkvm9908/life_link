
import pytest

from apps.inventory.compatibility import (
    BLOOD_GROUPS,
    can_donate_to,
    can_receive_from,
)


@pytest.mark.parametrize("donor_group", BLOOD_GROUPS)
@pytest.mark.parametrize("recipient_group", BLOOD_GROUPS)
def test_donation_and_reception_are_reciprocal(
    donor_group,
    recipient_group,
):
    can_donate = recipient_group in can_donate_to(donor_group)
    can_receive = donor_group in can_receive_from(recipient_group)

    assert can_donate == can_receive


def test_o_negative_is_universal_donor():
    assert set(can_donate_to("O-")) == set(BLOOD_GROUPS)


def test_ab_positive_is_universal_recipient():
    assert set(can_receive_from("AB+")) == set(BLOOD_GROUPS)


def test_ab_positive_can_donate_only_to_ab_positive():
    assert can_donate_to("AB+") == ["AB+"]


def test_o_negative_can_receive_only_from_o_negative():
    assert can_receive_from("O-") == ["O-"]


def test_invalid_donor_group():
    with pytest.raises(ValueError):
        can_donate_to("X+")


def test_invalid_recipient_group():
    with pytest.raises(ValueError):
        can_receive_from("X+")
