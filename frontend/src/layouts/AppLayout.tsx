
import { useState, type ReactNode } from "react";
import {
  Activity,
  ClipboardList,
  Droplet,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  Sun,
  Users,
  UserRound,
  Hospital,
  X,
  ChevronRight,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../features/auth/hooks/useAuth";
import { useTheme } from "../providers/ThemeProvider";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const canManageRecords =
    user?.role === "admin" || user?.role === "staff";

  const canViewRequests =
    user?.role === "admin" ||
    user?.role === "staff" ||
    user?.role === "recipient";

  const navigation = [
    {
      label: "Overview",
      to: "/dashboard",
      icon: LayoutDashboard,
    },
    ...(user?.role === "donor"
      ? [{ label: "My Profile", to: "/profile", icon: UserRound }]
      : []),
    ...(user?.role === "recipient"
      ? [{ label: "My Profile", to: "/recipient/profile", icon: UserRound }]
      : []),
    ...(canViewRequests
      ? [{ label: "Requests", to: "/requests", icon: ClipboardList }]
      : []),
    ...(canManageRecords
      ? [
          { label: "Donors", to: "/donors", icon: Users },
          { label: "Inventory", to: "/inventory", icon: Package },
          { label: "Hospitals", to: "/hospitals", icon: Hospital },
        ]
      : []),
  ];

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  return (
    <div className="min-h-screen bg-canvas text-content">
      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={closeMobileMenu}
        />
      )}

      {/* Sidebar */}
      <aside
        className={[
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col",
          "border-r border-outline bg-surface",
          "transition-transform duration-300 ease-in-out",
          "lg:translate-x-0",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        {/* Brand */}
        <div className="flex h-20 shrink-0 items-center gap-3 border-b border-outline px-6">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-brand text-white shadow-lg shadow-brand/20">
            <Droplet className="size-6 fill-current" />
          </div>

          <div className="min-w-0">
            <p className="text-xl font-extrabold tracking-tight text-content">
              LifeLink
            </p>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-content-muted">
              Blood bank platform
            </p>
          </div>

          <button
            type="button"
            aria-label="Close menu"
            onClick={closeMobileMenu}
            className="ml-auto rounded-xl p-2 text-content-secondary transition hover:bg-surface-muted lg:hidden"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-content-muted">
            Workspace
          </p>

          <nav aria-label="Dashboard navigation" className="space-y-1.5">
            {navigation.map(({ label, to, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  [
                    "group flex items-center gap-3 rounded-xl px-3.5 py-3",
                    "text-sm font-semibold transition-all duration-200",
                    isActive
                      ? "bg-brand-soft text-brand"
                      : "text-content-secondary hover:bg-surface-muted hover:text-content",
                  ].join(" ")
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={[
                        "size-[19px] shrink-0 transition-colors",
                        isActive
                          ? "text-brand"
                          : "text-content-muted group-hover:text-content",
                      ].join(" ")}
                    />

                    <span className="flex-1">{label}</span>

                    {isActive && (
                      <ChevronRight className="size-4 text-brand" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* User and logout */}
        <div className="shrink-0 border-t border-outline p-4">
          <div className="flex items-center gap-3 rounded-2xl bg-surface-muted p-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-sm font-extrabold text-brand">
              {user?.full_name?.charAt(0).toUpperCase() ?? "U"}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-content">
                {user?.full_name ?? "User"}
              </p>
              <p className="truncate text-xs capitalize text-content-secondary">
                {user?.role ?? "Account"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold text-content-secondary transition hover:bg-danger/10 hover:text-danger"
          >
            <LogOut className="size-[18px]" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="min-h-screen lg:pl-72">
        {/* Top header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-outline bg-surface/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileMenuOpen(true)}
              className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-outline bg-surface text-content-secondary transition hover:bg-surface-muted lg:hidden"
            >
              <Menu className="size-5" />
            </button>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-content sm:text-base">
                LifeLink Workspace
              </p>
              <p className="hidden text-xs text-content-muted sm:block">
                Blood availability and donor coordination
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-outline bg-surface-muted px-3 py-2 md:flex">
              <Activity className="size-3.5 text-success" />
              <span className="text-xs font-semibold text-content-secondary">
                Signed-in session
              </span>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="flex size-10 items-center justify-center rounded-xl border border-outline bg-surface text-content-secondary transition hover:bg-surface-muted hover:text-content"
            >
              {theme === "dark" ? (
                <Sun className="size-[18px]" />
              ) : (
                <Moon className="size-[18px]" />
              )}
            </button>
          </div>
        </header>

        {/* Page area */}
        <main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9">
          {children}
        </main>
      </div>
    </div>
  );
}
