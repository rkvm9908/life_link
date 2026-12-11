import type { ReactNode } from "react";
import { useState } from "react";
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

  return (
    <div className="min-h-screen bg-[#f6f7f9] text-slate-900">
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
          <span className="flex size-10 items-center justify-center rounded-xl bg-red-600 text-white shadow-sm shadow-red-200">
            <Droplet className="size-5 fill-current" />
          </span>

          <div>
            <p className="text-lg font-bold tracking-tight text-slate-950">
              LifeLink
            </p>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate-400">
              Blood bank platform
            </p>
          </div>

          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileMenuOpen(false)}
            className="ml-auto rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="px-4 pt-7">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Workspace
          </p>

          <nav aria-label="Dashboard navigation" className="mt-3 space-y-1">
            {navigation.map(({ label, to, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                    isActive
                      ? "bg-red-50 text-red-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                  }`
                }
              >
                <Icon className="size-[18px]" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-100 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-sm font-bold text-red-700">
              {user?.full_name?.charAt(0).toUpperCase() ?? "U"}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {user?.full_name}
              </p>
              <p className="truncate text-xs capitalize text-slate-500">
                {user?.role}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="size-[18px]" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
            >
              <Menu className="size-5" />
            </button>

            <div>
              <p className="text-sm font-semibold text-slate-900">
                LifeLink workspace
              </p>
              <p className="hidden text-xs text-slate-500 sm:block">
                Blood availability and donor coordination
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100"
            >
              {theme === "dark" ? (
                <Sun className="size-4" />
              ) : (
                <Moon className="size-4" />
              )}
            </button>

            <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 sm:flex">
              <Activity className="size-3.5 text-slate-500" />
              <span className="text-xs font-semibold text-slate-600">
                Signed-in session
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}