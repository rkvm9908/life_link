import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  AlertCircle,
  Droplet,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

import { stockApi } from "../../inventory/api/stockApi";
import { BLOOD_GROUPS } from "../../inventory/types/inventory";
import { useAuth } from "../../auth/hooks/useAuth";
import { InventoryAlertsPanel } from "../../inventory/components/InventoryAlertsPanel";
import { DashboardAnalyticsPanel } from "../components/DashboardAnalyticsPanel";
import { donorsApi } from "../../donors/api/donorsApi";

function formatUpdatedAt(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function DashboardPage() {
  const { user } = useAuth();

  const {
    data,
    isPending,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["public-blood-stock"],
    queryFn: stockApi.getPublicStock,
    refetchInterval: 60_000,
  });
  const donorSummaryQuery = useQuery({
    queryKey: ["my-donor-profile"],
    queryFn: donorsApi.getMyProfile,
    enabled: user?.role === "donor",
    retry: 1,
    });
  const stock = data?.stock;
  const totalUnits = stock
    ? Object.values(stock).reduce((total, units) => total + units, 0)
    : 0;

  const availableGroups = stock
    ? BLOOD_GROUPS.filter((group) => stock[group] > 0).length
    : 0;

  const highestStock = stock
    ? Math.max(1, ...Object.values(stock))
    : 1;

  const canViewStaffPanels =
    user?.role === "admin" || user?.role === "staff";

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-red-700">
            OVERVIEW
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Good to see you, {user?.full_name?.split(" ")[0]}.
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            Here’s the current blood availability snapshot from the LifeLink
            network.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-wait disabled:opacity-60"
        >
          <RefreshCw
            className={`size-4 ${isFetching ? "animate-spin" : ""}`}
          />
          Refresh data
        </button>
      </section>

      {isError && (
        <section
          role="alert"
          className="flex flex-col gap-4 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-red-600" />
            <div>
              <p className="font-semibold text-red-900">
                Blood stock could not be loaded
              </p>
              <p className="mt-1 text-sm text-red-700">
                Please check your connection or try again in a moment.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void refetch()}
            className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800"
          >
            Try again
          </button>
        </section>
      )}

      {canViewStaffPanels && (
        <>
          <InventoryAlertsPanel />
          <DashboardAnalyticsPanel />
        </>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Available units
            </span>
            <span className="flex size-10 items-center justify-center rounded-xl bg-red-50 text-red-700">
              <Droplet className="size-5" />
            </span>
          </div>
          {isPending ? (
            <div className="mt-5 h-9 w-24 animate-pulse rounded-lg bg-slate-100" />
          ) : (
            <p className="mt-4 text-3xl font-bold tracking-tight text-slate-950">
              {isError ? "—" : totalUnits.toLocaleString("en-IN")}
            </p>
          )}
          <p className="mt-2 text-xs text-slate-500">
            Available and non-expired units
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Blood groups in stock
            </span>
            <span className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Activity className="size-5" />
            </span>
          </div>
          {isPending ? (
            <div className="mt-5 h-9 w-24 animate-pulse rounded-lg bg-slate-100" />
          ) : (
            <p className="mt-4 text-3xl font-bold tracking-tight text-slate-950">
              {isError ? "—" : `${availableGroups} / 8`}
            </p>
          )}
          <p className="mt-2 text-xs text-slate-500">
            Groups with at least one available unit
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Your account
            </span>
            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <ShieldCheck className="size-5" />
            </span>
          </div>
          <p className="mt-4 text-2xl font-bold capitalize tracking-tight text-slate-950">
            {user?.role ?? "Member"}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Your LifeLink access role
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Data refresh
            </span>
            <span className="flex size-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
              <TrendingUp className="size-5" />
            </span>
          </div>
          <p className="mt-4 text-2xl font-bold tracking-tight text-slate-950">
            60 sec
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Automatic stock refresh interval
          </p>
        </article>
      </section>
{user?.role === "donor" && (
  <section>
    <div className="mb-4">
      <h2 className="text-xl font-bold text-slate-950">
        Your Donation Summary
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Your contribution to saving lives.
      </p>
    </div>

    {donorSummaryQuery.isPending ? (
      <div className="grid gap-4 sm:grid-cols-2">
        {[1, 2].map((item) => (
          <div
            key={item}
            className="h-32 animate-pulse rounded-2xl bg-slate-100"
          />
        ))}
      </div>
    ) : donorSummaryQuery.isError ? (
      <div role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">
        Unable to load your donation summary.
        <button
          type="button"
          onClick={() => void donorSummaryQuery.refetch()}
          className="ml-2 font-semibold underline"
        >
          Retry
        </button>
      </div>
    ) : (
      <div className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Donations
          </p>
          <p className="mt-3 text-4xl font-bold text-red-600">
            {donorSummaryQuery.data.total_donations}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Successful donations recorded
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Blood Donated
          </p>
          <p className="mt-3 text-4xl font-bold text-emerald-600">
            {donorSummaryQuery.data.total_donated_ml.toLocaleString("en-IN")}
            <span className="ml-2 text-lg">ml</span>
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Total recorded blood volume
          </p>
        </article>
      </div>
    )}
  </section>
)}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div>
            <h2 className="text-lg font-bold text-slate-950">
              Blood availability
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Current available units by blood group
            </p>
          </div>

          {data && (
            <p className="text-xs text-slate-500">
              Updated {formatUpdatedAt(data.updated_at)}
            </p>
          )}
        </div>

        <div className="p-5 sm:p-7">
          {isPending ? (
            <div className="grid gap-5 sm:grid-cols-2">
              {BLOOD_GROUPS.map((group) => (
                <div key={group} className="animate-pulse space-y-3">
                  <div className="h-4 w-16 rounded bg-slate-100" />
                  <div className="h-2.5 rounded-full bg-slate-100" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Stock information is temporarily unavailable.
            </p>
          ) : totalUnits === 0 ? (
            <div className="py-12 text-center">
              <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                <Droplet className="size-6" />
              </span>
              <h3 className="mt-4 font-semibold text-slate-900">
                No available stock right now
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                There are currently no non-expired units listed as available.
              </p>
            </div>
          ) : (
            <div className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
              {BLOOD_GROUPS.map((group) => {
                const units = stock?.[group] ?? 0;
                const percentage = (units / highestStock) * 100;

                return (
                  <div key={group}>
                    <div className="mb-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="flex size-10 items-center justify-center rounded-xl bg-red-50 text-sm font-bold text-red-700">
                          {group}
                        </span>
                        <span className="text-sm font-semibold text-slate-700">
                          {group} blood
                        </span>
                      </div>
                      <span className="text-sm font-bold tabular-nums text-slate-900">
                        {units.toLocaleString("en-IN")}{" "}
                        <span className="font-normal text-slate-500">
                          units
                        </span>
                      </span>
                    </div>

                    <div
                      className="h-2.5 overflow-hidden rounded-full bg-slate-100"
                      role="progressbar"
                      aria-label={`${group} blood stock`}
                      aria-valuemin={0}
                      aria-valuemax={highestStock}
                      aria-valuenow={units}
                    >
                      <div
                        className="h-full rounded-full bg-red-600 transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
      
      <p className="text-xs leading-5 text-slate-400">
        Stock figures are informational and reflect available, non-expired
        units reported by the LifeLink API. Confirm availability with the
        responsible blood bank before making clinical decisions.
      </p>
    </div>
  );
}