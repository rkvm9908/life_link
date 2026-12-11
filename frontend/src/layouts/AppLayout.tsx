
import { useState, type ReactNode } from "react";
import {
  Activity,
  ChevronRight,
  ClipboardList,
  Droplet,
  Hospital,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  Sun,
  UserRound,
  Users,
  X,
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

  const userInitial =
    user?.full_name?.trim().charAt(0).toUpperCase() || "U";

  return (
    <div className="relative min-h-screen overflow-x-clip bg-app-bg text-content">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -left-40 -top-40 size-[30rem] rounded-full bg-brand/8 blur-[130px]" />
        <div className="absolute right-0 top-0 size-[24rem] rounded-full bg-info/5 blur-[130px]" />
      </div>

      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm lg:hidden"
          onClick={closeMobileMenu}
        />
      )}

      <aside
        className={[
          "fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col",
          "border-r border-outline bg-surface",
          "shadow-[18px_0_60px_rgba(0,0,0,0.12)]",
          "transition-transform duration-300 ease-out",
          "lg:translate-x-0 lg:shadow-none",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        <div className="relative flex h-[88px] shrink-0 items-center gap-3 border-b border-outline px-6">
          <div className="absolute inset-x-6 bottom-0 h-px bg-gradient-to-r from-transparent via-brand/40 to-transparent" />

          <div className="relative flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand-strong text-white shadow-lg shadow-brand/25">
            <Droplet className="size-6 fill-current" strokeWidth={1.8} />
            <span className="absolute -right-1 -top-1 size-3 rounded-full border-2 border-surface bg-success" />
          </div>

          <div className="min-w-0">
            <p className="font-display text-[21px] font-extrabold tracking-[-0.06em] text-content">
              Life<span className="text-brand">Link</span>
            </p>
            <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.2em] text-content-muted">
              Blood network platform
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

        <div className="flex-1 overflow-y-auto px-4 py-7">
          <div className="mb-4 flex items-center justify-between px-3">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-content-muted">
              Workspace
            </p>
            <span className="rounded-md border border-outline px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-content-muted">
              MENU
            </span>
          </div>

          <nav aria-label="Dashboard navigation" className="space-y-1.5">
            {navigation.map(({ label, to, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  [
                    "group relative flex items-center gap-3 overflow-hidden rounded-xl px-3.5 py-3.5",
                    "text-[13px] font-semibold transition-all duration-200",
                    isActive
                      ? "bg-brand/12 text-brand shadow-[inset_0_0_0_1px_rgb(240_107_130_/_0.13)]"
                      : "text-content-secondary hover:bg-surface-muted hover:text-content",
                  ].join(" ")
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-brand shadow-[0_0_12px_var(--brand)]" />
                    )}

                    <Icon
                      className={[
                        "size-[18px] shrink-0 transition-colors",
                        isActive
                          ? "text-brand"
                          : "text-content-muted group-hover:text-content",
                      ].join(" ")}
                      strokeWidth={isActive ? 2.3 : 1.8}
                    />

                    <span className="flex-1">{label}</span>

                    {isActive && (
                      <ChevronRight className="size-4 text-brand/80" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="mt-9 rounded-2xl border border-brand/15 bg-gradient-to-br from-brand/10 via-brand/5 to-transparent p-4">
            <div className="mb-3 flex size-9 items-center justify-center rounded-xl bg-brand/15 text-brand">
              <Activity className="size-[18px]" />
            </div>
            <p className="text-xs font-bold text-content">
              Every drop matters.
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-content-secondary">
              Connecting donors, hospitals and people who need blood.
            </p>
          </div>
        </div>

        <div className="shrink-0 border-t border-outline p-4">
          <div className="flex items-center gap-3 rounded-2xl border border-outline bg-surface-muted/70 p-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-sm font-extrabold text-brand">
              {userInitial}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-bold text-content">
                {user?.full_name ?? "User"}
              </p>
              <p className="mt-0.5 truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-content-muted">
                {user?.role ?? "Account"}
              </p>
            </div>

            <span className="size-2 rounded-full bg-success shadow-[0_0_10px_var(--success)]" />
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold text-content-secondary transition hover:bg-danger/10 hover:text-danger"
          >
            <LogOut className="size-[17px]" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="relative min-h-screen lg:pl-[280px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-outline/80 bg-app-bg/85 px-4 backdrop-blur-2xl sm:px-7 lg:px-9">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileMenuOpen(true)}
              className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-outline bg-surface text-content-secondary transition hover:border-brand/40 hover:text-brand lg:hidden"
            >
              <Menu className="size-5" />
            </button>

            <div className="min-w-0">
              <p className="truncate text-[13px] font-bold text-content sm:text-sm">
                LifeLink Workspace
              </p>
              <p className="mt-0.5 hidden text-[11px] text-content-muted sm:block">
                Blood availability · Donor coordination · Requests
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-outline bg-surface px-3 py-2 md:flex">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-40" />
                <span className="relative inline-flex size-2 rounded-full bg-success" />
              </span>
              <span className="text-[10px] font-semibold tracking-wide text-content-secondary">
                SESSION ACTIVE
              </span>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="flex size-10 items-center justify-center rounded-xl border border-outline bg-surface text-content-secondary transition hover:border-brand/40 hover:bg-brand/5 hover:text-brand"
            >
              {theme === "dark" ? (
                <Sun className="size-[18px]" />
              ) : (
                <Moon className="size-[18px]" />
              )}
            </button>
          </div>
        </header>

        <main className="mx-auto min-h-[calc(100vh-76px)] w-full max-w-[1600px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9 lg:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}
