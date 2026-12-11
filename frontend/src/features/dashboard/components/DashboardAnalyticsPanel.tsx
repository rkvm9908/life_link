import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  AlertCircle,
  CalendarDays,
  Droplet,
  RefreshCw,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { analyticsApi } from "../api/analyticsApi";

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function DashboardAnalyticsPanel() {
  const {
    data,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["dashboard-analytics"],
    queryFn: analyticsApi.getDashboardAnalytics,
    refetchInterval: 60_000,
  });

  return (
    <section className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-red-700">
            PERFORMANCE
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-950">
            Dashboard analytics
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Donations and blood requests over the last six months.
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
          Refresh analytics
        </button>
      </div>

      {isPending ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="h-28 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-28 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-72 animate-pulse rounded-2xl bg-slate-100 lg:col-span-1" />
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-red-600" />
            <div>
              <p className="font-semibold text-red-900">
                Analytics could not be loaded
              </p>
              <p className="mt-1 text-sm text-red-700">
                Please try again. Check that the analytics API is available
                and your staff session is active.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            className="w-fit rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Donations recorded
                </p>
                <span className="flex size-10 items-center justify-center rounded-xl bg-red-50 text-red-700">
                  <Droplet className="size-5" />
                </span>
              </div>
              <p className="mt-4 text-3xl font-bold tabular-nums text-slate-950">
                {data.summary.total_donations.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                During the last six months
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Blood requests
                </p>
                <span className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Activity className="size-5" />
                </span>
              </div>
              <p className="mt-4 text-3xl font-bold tabular-nums text-slate-950">
                {data.summary.total_requests.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                During the last six months
              </p>
            </article>
          </div>

          <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
            <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5">
                <h3 className="font-bold text-slate-950">
                  Donations vs requests
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Monthly activity comparison
                </p>
              </div>

              {data.monthly_activity.length === 0 ? (
                <div className="flex h-64 items-center justify-center text-sm text-slate-500">
                  No monthly analytics available.
                </div>
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.monthly_activity}
                      margin={{ top: 8, right: 8, left: -18, bottom: 4 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip />
                      <Legend />
                      <Bar
                        dataKey="donations"
                        name="Donations"
                        fill="#dc2626"
                        radius={[5, 5, 0, 0]}
                      />
                      <Bar
                        dataKey="requests"
                        name="Requests"
                        fill="#2563eb"
                        radius={[5, 5, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </article>

            <article className="min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-5">
                <div className="flex items-center gap-2">
                  <CalendarDays className="size-5 text-slate-500" />
                  <h3 className="font-bold text-slate-950">
                    Recent activity
                  </h3>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  Latest donations and request updates
                </p>
              </div>

              {data.recent_activity.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <Activity className="mx-auto size-8 text-slate-300" />
                  <p className="mt-3 text-sm font-medium text-slate-700">
                    No recent activity
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    New donations and request updates will appear here.
                  </p>
                </div>
              ) : (
                <ul className="max-h-[360px] divide-y divide-slate-100 overflow-y-auto">
                  {data.recent_activity.map((item) => (
                    <li key={item.id} className="flex gap-3 px-5 py-4">
                      <span
                        className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl ${
                          item.type === "donation"
                            ? "bg-red-50 text-red-700"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {item.type === "donation" ? (
                          <Droplet className="size-4" />
                        ) : (
                          <Activity className="size-4" />
                        )}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-800">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.details}
                        </p>
                        <p className="mt-1.5 text-xs text-slate-400">
                          {formatDateTime(item.created_at)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </div>

          <p className="text-right text-xs text-slate-400">
            Analytics updated {formatDateTime(data.generated_at)}
          </p>
        </>
      )}
    </section>
  );
}