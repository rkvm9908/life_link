from rest_framework.permissions import BasePermission

from .models import Role


class HasRole(BasePermission):
    """Subclass and set `allowed_roles`."""

    allowed_roles: tuple = ()

    def has_permission(self, request, view):
        u = request.user
        return bool(u and u.is_authenticated and u.role in self.allowed_roles)


class IsAdmin(HasRole):
    allowed_roles = (Role.ADMIN,)


class IsStaffOrAdmin(HasRole):
    allowed_roles = (Role.ADMIN, Role.STAFF)
