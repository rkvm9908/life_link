import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  CalendarClock,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { notificationsApi } from "../../notifications/api/notificationsApi";

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatUpdatedAt(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

const componentLabels: Record<string, string> = {
  whole_blood: "Whole blood",
  rbc: "Red blood cells",
  plasma: "Plasma",
  platelets: "Platelets",
};

export function InventoryAlertsPanel() {
  const {
    data,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["inventory-alerts"],
    queryFn: notificationsApi.getAlerts,
    refetchInterval: 60_000,
  });

  return (
    <section className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-red-700">
            INVENTORY MONITORING
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-950">
            Stock alerts
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Low-stock groups and blood units nearing expiry.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-wait disabled:opacity-60"
        >
          <RefreshCw
            className={`size-4 ${isFetching ? "animate-spin" : ""}`}
          />
          Refresh alerts
        </button>
      </div>

      {isPending ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="h-56 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-56 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-red-600" />
            <div>
              <p className="font-semibold text-red-900">
                Inventory alerts could not be loaded
              </p>
              <p className="mt-1 text-sm text-red-700">
                Please try again. Your session may need to be refreshed.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            className="w-fit rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <article className="overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-amber-100 bg-amber-50/70 px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                    <AlertTriangle className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-bold text-slate-950">
                      Low stock
                    </h3>
                    <p className="text-xs text-slate-500">
                      Below {data.low_stock_threshold} available units
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold tabular-nums text-amber-900">
                  {data.summary.low_stock_groups}
                </span>
              </div>

              {data.low_stock.length === 0 ? (
                <div className="flex items-center gap-3 px-5 py-8">
                  <ShieldCheck className="size-5 text-emerald-600" />
                  <p className="text-sm text-slate-600">
                    All blood groups are at or above the configured threshold.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {data.low_stock.map((item) => (
                    <li
                      key={item.blood_group}
                      className="flex items-center justify-between gap-4 px-5 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 items-center justify-center rounded-lg bg-red-50 text-sm font-bold text-red-700">
                          {item.blood_group}
                        </span>
                        <span className="text-sm font-medium text-slate-700">
                          {item.blood_group} blood
                        </span>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-bold tabular-nums text-red-700">
                          {item.available_units} units
                        </p>
                        <p className="text-xs text-slate-500">
                          Threshold: {item.threshold}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-orange-100 bg-orange-50/70 px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-orange-100 text-orange-800">
                    <CalendarClock className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-bold text-slate-950">
                      Expiring soon
                    </h3>
                    <p className="text-xs text-slate-500">
                      Available units expiring within 7 days
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-orange-100 px-3 py-1 text-sm font-bold tabular-nums text-orange-900">
                  {data.summary.expiring_units}
                </span>
              </div>

              {data.expiring_units.length === 0 ? (
                <div className="flex items-center gap-3 px-5 py-8">
                  <ShieldCheck className="size-5 text-emerald-600" />
                  <p className="text-sm text-slate-600">
                    No available units are nearing expiry.
                  </p>
                </div>
              ) : (
                <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                  {data.expiring_units.map((unit) => (
                    <li
                      key={unit.id}
                      className="flex flex-col justify-between gap-2 px-5 py-3 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 items-center justify-center rounded-lg bg-red-50 text-sm font-bold text-red-700">
                          {unit.blood_group}
                        </span>

                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {unit.blood_group} ·{" "}
                            {componentLabels[unit.component] ?? unit.component}
                          </p>
                          <p className="text-xs text-slate-500">
                            Unit #{unit.id} · {unit.volume_ml} ml
                          </p>
                        </div>
                      </div>

                      <div className="sm:text-right">
                        <p className="text-sm font-semibold text-orange-800">
                          {unit.days_until_expiry === 0
                            ? "Expires today"
                            : `${unit.days_until_expiry} days left`}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatDate(unit.expires_on)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </div>

          <p className="text-right text-xs text-slate-400">
            Alerts updated {formatUpdatedAt(data.generated_at)}
          </p>
        </>
      )}
    </section>
  );
}