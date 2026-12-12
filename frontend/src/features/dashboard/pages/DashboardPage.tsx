
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  ArrowUpRight,
  Clock3,
  Droplet,
  Heart,
  RefreshCw,
  ShieldCheck,
  Sparkles,                               
} from "lucide-react";

import { Button } from "../../../components/ui/Button";
import { Badge } from "../../../components/ui/Badge";
import { stockApi } from "../../inventory/api/stockApi";
import { BLOOD_GROUPS } from "../../inventory/types/inventory";
import { useAuth } from "../../auth/hooks/useAuth";
import { InventoryAlertsPanel } from "../../inventory/components/InventoryAlertsPanel";
import { DashboardAnalyticsPanel } from "../components/DashboardAnalyticsPanel";
import { donorsApi } from "../../donors/api/donorsApi";
import "./DashboardPage.css";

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

  const firstName = user?.full_name?.split(" ")[0] || "there";

  return (
    <main className="ll-dashboard">
      <section className="ll-dash-hero">
        <div className="ll-dash-hero-glow" />
        <div className="ll-dash-hero-content">
          <div className="ll-dash-welcome">
            <span className="ll-dash-kicker">
              <Sparkles size={14} /> YOUR LIFELINK WORKSPACE
            </span>

            <h1>
              Welcome back,
              <span>{firstName}.</span>
            </h1>

            <p>
              {canViewStaffPanels
                ? "Your blood bank overview, activity and inventory insights — all in one place."
                : user?.role === "donor"
                  ? "Your contribution matters. Here's your latest donation and blood availability overview."
                  : "Stay connected with blood availability and your LifeLink activity."}
            </p>

            <div className="ll-dash-hero-meta">
              <span>
                <span className="ll-dash-online-dot" />
                Workspace active
              </span>
              <span className="ll-dash-role">
                <ShieldCheck size={14} />
                {user?.role ?? "Member"}
              </span>
            </div>
          </div>

          <div className="ll-dash-hero-action">
            <div className="ll-dash-hero-symbol">
              <Droplet size={46} fill="currentColor" />
              <span />
            </div>

            <Button
              variant="outline"
              onClick={() => void refetch()}
              loading={isFetching}
              leftIcon={
                !isFetching ? <RefreshCw className="size-4" /> : undefined
              }
              className="ll-dash-refresh"
            >
              Refresh overview
            </Button>
          </div>
        </div>
        <div className="ll-dash-hero-bottom">
          <span>EVERY DROP CONNECTS</span>
          <span>01 / OVERVIEW</span>
        </div>
      </section>

      {isError && (
        <div className="ll-dash-error" role="alert">
          <div>
            <strong>Blood stock could not be loaded</strong>
            <p>Please check your connection and try again.</p>
          </div>
          <Button variant="outline" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      )}

      <section className="ll-dash-section">
        <div className="ll-dash-section-heading">
          <div>
            <span className="ll-dash-section-kicker">AT A GLANCE</span>
            <h2>Your overview</h2>
            <p>Key information from your LifeLink workspace.</p>
          </div>
          <Badge variant="success" dot>
            Auto refresh · 60 sec
          </Badge>
        </div>

        <div className="ll-dash-metrics">
          <article className="ll-dash-metric ll-metric-primary">
            <div className="ll-dash-metric-top">
              <span>Available units</span>
              <span className="ll-dash-metric-icon">
                <Droplet size={21} />
              </span>
            </div>
            <strong>
              {isPending || isError ? "—" : totalUnits.toLocaleString("en-IN")}
            </strong>
            <div className="ll-dash-metric-foot">
              <span><Activity size={14} /> Non-expired stock</span>
              <span className="ll-metric-arrow"><ArrowUpRight size={17} /></span>
            </div>
          </article>

          <article className="ll-dash-metric">
            <div className="ll-dash-metric-top">
              <span>Groups in stock</span>
              <span className="ll-dash-metric-icon ll-icon-blue">
                <Activity size={21} />
              </span>
            </div>
            <strong>
              {isPending || isError ? "—" : `${availableGroups}/8`}
            </strong>
            <div className="ll-dash-metric-foot">
              <span>Blood groups available</span>
              <span className="ll-metric-arrow"><ArrowUpRight size={17} /></span>
            </div>
          </article>

          <article className="ll-dash-metric">
            <div className="ll-dash-metric-top">
              <span>Account role</span>
              <span className="ll-dash-metric-icon ll-icon-green">
                <ShieldCheck size={21} />
              </span>
            </div>
            <strong className="ll-dash-role-value">
              {user?.role ?? "Member"}
            </strong>
            <div className="ll-dash-metric-foot">
              <span>LifeLink access level</span>
              <span className="ll-metric-arrow"><ArrowUpRight size={17} /></span>
            </div>
          </article>

          <article className="ll-dash-metric">
            <div className="ll-dash-metric-top">
              <span>Data refresh</span>
              <span className="ll-dash-metric-icon ll-icon-gold">
                <Clock3 size={21} />
              </span>
            </div>
            <strong>60 sec</strong>
            <div className="ll-dash-metric-foot">
              <span>Automatic refresh interval</span>
              <span className="ll-metric-arrow"><RefreshCw size={16} /></span>
            </div>
          </article>
        </div>
      </section>

      {canViewStaffPanels && (
        <div className="ll-dash-staff-panels">
          <InventoryAlertsPanel />
          <DashboardAnalyticsPanel />
        </div>
      )}

      {user?.role === "donor" && (
        <section className="ll-dash-section">
          <div className="ll-dash-section-heading">
            <div>
              <span className="ll-dash-section-kicker">YOUR CONTRIBUTION</span>
              <h2>Your donation journey</h2>
              <p>Every contribution is part of something meaningful.</p>
            </div>
            <span className="ll-dash-heading-icon"><Heart size={19} /></span>
          </div>

          {donorSummaryQuery.isPending ? (
            <div className="ll-dash-donor-grid">
              {[1, 2].map((item) => (
                <div className="ll-dash-donor-card" key={item}>
                  <div className="ll-dash-skeleton ll-skeleton-short" />
                  <div className="ll-dash-skeleton ll-skeleton-number" />
                </div>
              ))}
            </div>
          ) : donorSummaryQuery.isError ? (
            <div className="ll-dash-error" role="alert">
              <div>
                <strong>Donation summary unavailable</strong>
                <p>We couldn't load your donation details.</p>
              </div>
              <Button
                variant="outline"
                onClick={() => void donorSummaryQuery.refetch()}
              >
                Try again
              </Button>
            </div>
          ) : (
            <div className="ll-dash-donor-grid">
              <article className="ll-dash-donor-card">
                <span className="ll-dash-donor-icon">
                  <Droplet size={21} />
                </span>
                <p>Total donations</p>
                <strong>
                  {donorSummaryQuery.data.total_donations.toLocaleString("en-IN")}
                </strong>
                <small>Successful donations recorded</small>
              </article>

              <article className="ll-dash-donor-card">
                <span className="ll-dash-donor-icon ll-donor-icon-green">
                  <Heart size={21} />
                </span>
                <p>Total blood donated</p>
                <strong>
                  {donorSummaryQuery.data.total_donated_ml.toLocaleString("en-IN")}
                  <small> ml</small>
                </strong>
                <small>Total recorded blood volume</small>
              </article>
            </div>
          )}
        </section>
      )}

      <section className="ll-dash-stock-section">
        <div className="ll-dash-stock-heading">
          <div>
            <span className="ll-dash-section-kicker">LIVE INVENTORY</span>
            <h2>Blood availability</h2>
            <p>Current available units across all eight blood groups.</p>
          </div>

          {data && (
            <div className="ll-dash-stock-status">
              <Badge variant="success" dot>Live data</Badge>
              <span>Updated {formatUpdatedAt(data.updated_at)}</span>
            </div>
          )}
        </div>

        <div className="ll-dash-stock-content">
          {isPending ? (
            <div className="ll-dash-stock-grid">
              {BLOOD_GROUPS.map((group) => (
                <div className="ll-dash-stock-item" key={group}>
                  <div className="ll-dash-skeleton ll-skeleton-short" />
                  <div className="ll-dash-skeleton ll-skeleton-bar" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="ll-dash-stock-empty">
              <Droplet size={28} />
              <strong>Stock information unavailable</strong>
              <p>Refresh the page or try again later.</p>
            </div>
          ) : totalUnits === 0 ? (
            <div className="ll-dash-stock-empty">
              <Droplet size={28} />
              <strong>No available stock right now</strong>
              <p>There are currently no non-expired units listed as available.</p>
            </div>
          ) : (
            <div className="ll-dash-stock-grid">
              {BLOOD_GROUPS.map((group, index) => {
                const units = stock?.[group] ?? 0;
                const percentage = (units / highestStock) * 100;
                const isLow = units > 0 && units <= 5;

                return (
                  <article
                    className="ll-dash-stock-item"
                    key={group}
                    style={{ animationDelay: `${index * 55}ms` }}
                  >
                    <div className="ll-dash-stock-item-top">
                      <div className="ll-dash-blood-group">{group}</div>
                      <div className="ll-dash-stock-units">
                        <strong>{units.toLocaleString("en-IN")}</strong>
                        <span>units</span>
                      </div>
                    </div>

                    <div
                      className="ll-dash-stock-track"
                      role="progressbar"
                      aria-label={`${group} blood stock`}
                      aria-valuemin={0}
                      aria-valuemax={highestStock}
                      aria-valuenow={units}
                    >
                      <span
                        className={
                          units === 0
                            ? "ll-stock-zero"
                            : isLow
                              ? "ll-stock-low"
                              : "ll-stock-normal"
                        }
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <div className="ll-dash-stock-label">
                      <span className={
                        units === 0
                          ? "ll-stock-status-empty"
                          : isLow
                            ? "ll-stock-status-low"
                            : "ll-stock-status-ok"
                      } />
                      {units === 0
                        ? "Out of stock"
                        : isLow
                          ? "Low availability"
                          : "Available"}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <footer className="ll-dash-footnote">
        <span><ShieldCheck size={15} /> LifeLink inventory overview</span>
        <span>
          Stock figures reflect available, non-expired units reported by the
          LifeLink API. Confirm availability with the responsible blood bank
          before making clinical decisions.
        </span>
      </footer>
    </main>
  );
}
