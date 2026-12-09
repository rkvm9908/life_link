
BLOOD_GROUPS = (
    "A+",
    "A-",
    "B+",
    "B-",
    "AB+",
    "AB-",
    "O+",
    "O-",
)

# Donor blood group -> compatible recipient groups.
DONATE_TO = {
    "O-": ("O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"),
    "O+": ("O+", "A+", "B+", "AB+"),
    "A-": ("A-", "A+", "AB-", "AB+"),
    "A+": ("A+", "AB+"),
    "B-": ("B-", "B+", "AB-", "AB+"),
    "B+": ("B+", "AB+"),
    "AB-": ("AB-", "AB+"),
    "AB+": ("AB+",),
}

# Recipient blood group -> compatible donor groups.
RECEIVE_FROM = {
    "O-": ("O-",),
    "O+": ("O-", "O+"),
    "A-": ("O-", "A-"),
    "A+": ("O-", "O+", "A-", "A+"),
    "B-": ("O-", "B-"),
    "B+": ("O-", "O+", "B-", "B+"),
    "AB-": ("O-", "A-", "B-", "AB-"),
    "AB+": BLOOD_GROUPS,
}


def _validate_group(group):
    if group not in BLOOD_GROUPS:
        raise ValueError(f"Invalid blood group: {group}")


def can_donate_to(group):
    """
    Return recipient groups that can receive red cells
    from the supplied donor blood group.
    """
    _validate_group(group)
    return list(DONATE_TO[group])


def can_receive_from(group):
    """
    Return donor groups that can donate red cells
    to the supplied recipient blood group.
    """
    _validate_group(group)
    return list(RECEIVE_FROM[group])
