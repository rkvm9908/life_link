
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
    <section className="ll-dash-alerts">
      <div className="ll-dash-panel-heading">
        <div>
          <span className="ll-dash-section-kicker">INVENTORY MONITORING</span>
          <h2>Stock alerts</h2>
          <p>Low-stock groups and blood units nearing expiry.</p>
        </div>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="ll-dash-panel-refresh"
        >
          <RefreshCw className={isFetching ? "ll-spin" : ""} size={16} />
          Refresh alerts
        </button>
      </div>

      {isPending ? (
        <div className="ll-dash-alert-grid">
          <div className="ll-dash-alert-skeleton" />
          <div className="ll-dash-alert-skeleton" />
        </div>
      ) : isError ? (
        <div className="ll-dash-panel-error" role="alert">
          <AlertTriangle size={21} />
          <div>
            <strong>Inventory alerts could not be loaded</strong>
            <p>Please try again. Your session may need to be refreshed.</p>
          </div>
          <button type="button" onClick={() => void refetch()}>
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="ll-dash-alert-grid">
            <article className="ll-dash-alert-card ll-alert-low">
              <div className="ll-dash-alert-heading">
                <span className="ll-dash-alert-icon">
                  <AlertTriangle size={20} />
                </span>
                <div>
                  <h3>Low stock</h3>
                  <p>Below {data.low_stock_threshold} available units</p>
                </div>
                <strong className="ll-dash-alert-count">
                  {data.summary.low_stock_groups}
                </strong>
              </div>

              {data.low_stock.length === 0 ? (
                <div className="ll-dash-alert-empty">
                  <ShieldCheck size={19} />
                  <p>
                    All blood groups are at or above the configured threshold.
                  </p>
                </div>
              ) : (
                <ul className="ll-dash-alert-list">
                  {data.low_stock.map((item) => (
                    <li key={item.blood_group}>
                      <span className="ll-dash-alert-blood">
                        {item.blood_group}
                      </span>
                      <span className="ll-dash-alert-blood-name">
                        {item.blood_group} blood
                      </span>
                      <span className="ll-dash-alert-value">
                        <strong>{item.available_units} units</strong>
                        <small>Threshold: {item.threshold}</small>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="ll-dash-alert-card ll-alert-expiry">
              <div className="ll-dash-alert-heading">
                <span className="ll-dash-alert-icon">
                  <CalendarClock size={20} />
                </span>
                <div>
                  <h3>Expiring soon</h3>
                  <p>Available units expiring within 7 days</p>
                </div>
                <strong className="ll-dash-alert-count">
                  {data.summary.expiring_units}
                </strong>
              </div>

              {data.expiring_units.length === 0 ? (
                <div className="ll-dash-alert-empty">
                  <ShieldCheck size={19} />
                  <p>No available units are nearing expiry.</p>
                </div>
              ) : (
                <ul className="ll-dash-alert-list ll-dash-expiry-list">
                  {data.expiring_units.map((unit) => (
                    <li key={unit.id}>
                      <span className="ll-dash-alert-blood">
                        {unit.blood_group}
                      </span>
                      <span className="ll-dash-alert-blood-name">
                        <strong>
                          {unit.blood_group} ·{" "}
                          {componentLabels[unit.component] ?? unit.component}
                        </strong>
                        <small>Unit #{unit.id} · {unit.volume_ml} ml</small>
                      </span>
                      <span className="ll-dash-alert-value">
                        <strong>
                          {unit.days_until_expiry === 0
                            ? "Expires today"
                            : `${unit.days_until_expiry} days left`}
                        </strong>
                        <small>{formatDate(unit.expires_on)}</small>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </div>

          <p className="ll-dash-generated">
            Alerts updated {formatUpdatedAt(data.generated_at)}
          </p>
        </>
      )}
    </section>
  );
}
