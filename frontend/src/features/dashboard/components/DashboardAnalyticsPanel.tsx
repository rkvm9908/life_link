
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
    <section className="ll-dash-analytics">
      <div className="ll-dash-panel-heading">
        <div>
          <span className="ll-dash-section-kicker">PERFORMANCE INSIGHTS</span>
          <h2>Dashboard analytics</h2>
          <p>Donations and blood requests over the last six months.</p>
        </div>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="ll-dash-panel-refresh"
        >
          <RefreshCw className={isFetching ? "ll-spin" : ""} size={16} />
          Refresh analytics
        </button>
      </div>

      {isPending ? (
        <div className="ll-dash-analytics-loading">
          <div />
          <div />
          <div />
        </div>
      ) : isError ? (
        <div className="ll-dash-panel-error" role="alert">
          <AlertCircle size={21} />
          <div>
            <strong>Analytics could not be loaded</strong>
            <p>
              Please try again. Check that the analytics API is available and
              your staff session is active.
            </p>
          </div>
          <button type="button" onClick={() => void refetch()}>
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="ll-dash-analytics-summary">
            <article>
              <span className="ll-dash-analytics-icon">
                <Droplet size={20} />
              </span>
              <p>Donations recorded</p>
              <strong>
                {data.summary.total_donations.toLocaleString("en-IN")}
              </strong>
              <small>During the last six months</small>
            </article>

            <article>
              <span className="ll-dash-analytics-icon ll-analytics-blue">
                <Activity size={20} />
              </span>
              <p>Blood requests</p>
              <strong>
                {data.summary.total_requests.toLocaleString("en-IN")}
              </strong>
              <small>During the last six months</small>
            </article>
          </div>

          <div className="ll-dash-analytics-layout">
            <article className="ll-dash-chart-card">
              <div className="ll-dash-card-heading">
                <div>
                  <h3>Donations vs requests</h3>
                  <p>Monthly activity comparison</p>
                </div>
                <span><Activity size={18} /></span>
              </div>

              {data.monthly_activity.length === 0 ? (
                <div className="ll-dash-chart-empty">
                  No monthly analytics available.
                </div>
              ) : (
                <div className="ll-dash-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.monthly_activity}
                      margin={{ top: 12, right: 8, left: -18, bottom: 4 }}
                    >
                      <CartesianGrid
                        stroke="var(--outline)"
                        strokeDasharray="4 5"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: "var(--content-secondary)" }}
                        tickLine={false}
                        axisLine={false}
                        interval="preserveStartEnd"
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: "var(--content-secondary)" }}
                        tickLine={false}
                        axisLine={false}
                        width={38}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 12,
                          border: "1px solid var(--outline)",
                          background: "var(--surface)",
                          color: "var(--content)",
                          fontSize: 12,
                        }}
                      />
                      <Legend
                        wrapperStyle={{ fontSize: 12, paddingTop: 12 }}
                      />
                      <Bar
                        dataKey="donations"
                        name="Donations"
                        fill="#df526b"
                        radius={[5, 5, 0, 0]}
                        maxBarSize={30}
                      />
                      <Bar
                        dataKey="requests"
                        name="Requests"
                        fill="#4d91c8"
                        radius={[5, 5, 0, 0]}
                        maxBarSize={30}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </article>

            <article className="ll-dash-activity-card">
              <div className="ll-dash-card-heading">
                <div>
                  <h3>Recent activity</h3>
                  <p>Latest donation and request updates</p>
                </div>
                <span><CalendarDays size={18} /></span>
              </div>

              {data.recent_activity.length === 0 ? (
                <div className="ll-dash-activity-empty">
                  <Activity size={27} />
                  <strong>No recent activity</strong>
                  <p>New donations and request updates will appear here.</p>
                </div>
              ) : (
                <ul className="ll-dash-activity-list">
                  {data.recent_activity.map((item) => (
                    <li key={item.id}>
                      <span
                        className={
                          item.type === "donation"
                            ? "ll-activity-icon ll-activity-donation"
                            : "ll-activity-icon ll-activity-request"
                        }
                      >
                        {item.type === "donation" ? (
                          <Droplet size={17} />
                        ) : (
                          <Activity size={17} />
                        )}
                      </span>
                      <div>
                        <strong>{item.title}</strong>
                        <p>{item.details}</p>
                        <small>{formatDateTime(item.created_at)}</small>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </div>

          <p className="ll-dash-generated">
            Analytics updated {formatDateTime(data.generated_at)}
          </p>
        </>
      )}
    </section>
  );
}
