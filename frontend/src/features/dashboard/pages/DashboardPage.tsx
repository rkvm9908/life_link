
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  Droplet,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import { PageHeader } from "../../../components/common/PageHeader";
import { LoadingState } from "../../../components/common/LoadingState";
import { ErrorState } from "../../../components/common/ErrorState";
import { EmptyState } from "../../../components/common/EmptyState";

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

const statCards = [
  {
    key: "stock",
    label: "Available units",
    description: "Available and non-expired units",
    icon: Droplet,
    tone: "brand",
  },
  {
    key: "groups",
    label: "Blood groups in stock",
    description: "Groups with available stock",
    icon: Activity,
    tone: "info",
  },
  {
    key: "role",
    label: "Your account",
    description: "Your LifeLink access role",
    icon: ShieldCheck,
    tone: "success",
  },
  {
    key: "refresh",
    label: "Data refresh",
    description: "Automatic stock refresh interval",
    icon: TrendingUp,
    tone: "warning",
  },
] as const;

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
    <div className="space-y-7 sm:space-y-9">
      <PageHeader
        eyebrow="Workspace overview"
        title={`Good to see you, ${firstName}.`}
        description="Here's the latest blood availability across the LifeLink network."
        action={
          <Button
            variant="outline"
            onClick={() => void refetch()}
            loading={isFetching}
            leftIcon={!isFetching ? <RefreshCw className="size-4" /> : undefined}
          >
            Refresh data
          </Button>
        }
      />

      {isError && (
        <ErrorState
          title="Blood stock could not be loaded"
          message="Please check your connection and try again."
          onRetry={() => void refetch()}
        />
      )}

      {canViewStaffPanels && (
        <div className="space-y-6">
          <InventoryAlertsPanel />
          <DashboardAnalyticsPanel />
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((item) => {
          const Icon = item.icon;

          let value = "—";

          if (!isError && !isPending) {
            if (item.key === "stock") {
              value = totalUnits.toLocaleString("en-IN");
            } else if (item.key === "groups") {
              value = `${availableGroups} / 8`;
            } else if (item.key === "role") {
              value = user?.role ?? "Member";
            } else {
              value = "60 sec";
            }
          }

          return (
            <Card key={item.key} className="relative overflow-hidden">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-content-secondary">
                    {item.label}
                  </p>

                  {isPending && item.key !== "role" && item.key !== "refresh" ? (
                    <div className="mt-4 h-9 w-24 animate-pulse rounded-lg bg-surface-muted" />
                  ) : (
                    <p className="mt-3 truncate text-3xl font-bold capitalize tracking-tight text-content">
                      {value}
                    </p>
                  )}
                </div>

                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <Icon className="size-5" />
                </span>
              </div>

              <p className="mt-3 text-xs text-content-muted">
                {item.description}
              </p>
            </Card>
          );
        })}
      </section>

      {user?.role === "donor" && (
        <section className="space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
              Your contribution
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-content">
              Donation summary
            </h2>
            <p className="mt-1 text-sm text-content-secondary">
              Your contribution to saving lives.
            </p>
          </div>

          {donorSummaryQuery.isPending ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {[1, 2].map((item) => (
                <Card key={item}>
                  <div className="h-4 w-28 animate-pulse rounded bg-surface-muted" />
                  <div className="mt-5 h-9 w-24 animate-pulse rounded bg-surface-muted" />
                </Card>
              ))}
            </div>
          ) : donorSummaryQuery.isError ? (
            <ErrorState
              title="Donation summary unavailable"
              message="We couldn't load your donation details."
              onRetry={() => void donorSummaryQuery.refetch()}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <Card>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-content-secondary">
                    Total donations
                  </p>
                  <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <Droplet className="size-5" />
                  </span>
                </div>
                <p className="mt-4 text-4xl font-bold tracking-tight text-content">
                  {donorSummaryQuery.data.total_donations}
                </p>
                <p className="mt-2 text-xs text-content-muted">
                  Successful donations recorded
                </p>
              </Card>

              <Card>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-content-secondary">
                    Total blood donated
                  </p>
                  <span className="flex size-10 items-center justify-center rounded-xl bg-success/10 text-success">
                    <Activity className="size-5" />
                  </span>
                </div>
                <p className="mt-4 text-4xl font-bold tracking-tight text-content">
                  {donorSummaryQuery.data.total_donated_ml.toLocaleString("en-IN")}
                  <span className="ml-2 text-lg font-semibold text-content-secondary">
                    ml
                  </span>
                </p>
                <p className="mt-2 text-xs text-content-muted">
                  Total recorded blood volume
                </p>
              </Card>
            </div>
          )}
        </section>
      )}

      <Card padding="none" className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-outline px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
              Live inventory
            </p>
            <h2 className="mt-1 text-lg font-bold text-content">
              Blood availability
            </h2>
            <p className="mt-1 text-sm text-content-secondary">
              Current available units by blood group.
            </p>
          </div>

          {data && (
            <div className="flex items-center gap-2">
              <Badge variant="success" dot>
                Live data
              </Badge>
              <span className="text-xs text-content-muted">
                Updated {formatUpdatedAt(data.updated_at)}
              </span>
            </div>
          )}
        </div>

        <div className="p-5 sm:p-7">
          {isPending ? (
            <LoadingState message="Loading blood availability..." />
          ) : isError ? (
            <EmptyState
              title="Stock information unavailable"
              description="Please refresh the page or try again later."
              icon={<Droplet className="size-7" />}
            />
          ) : totalUnits === 0 ? (
            <EmptyState
              title="No available stock right now"
              description="There are currently no non-expired units listed as available."
              icon={<Droplet className="size-7" />}
            />
          ) : (
            <div className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
              {BLOOD_GROUPS.map((group) => {
                const units = stock?.[group] ?? 0;
                const percentage = (units / highestStock) * 100;
                const isLow = units > 0 && units <= 5;

                return (
                  <div key={group}>
                    <div className="mb-2.5 flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-sm font-bold text-brand">
                          {group}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-content">
                            {group} blood
                          </p>
                          <p className="text-xs text-content-muted">
                            {units === 0 ? "Out of stock" : isLow ? "Low availability" : "In stock"}
                          </p>
                        </div>
                      </div>

                      <p className="shrink-0 text-sm font-bold tabular-nums text-content">
                        {units.toLocaleString("en-IN")}
                        <span className="ml-1 font-normal text-content-muted">
                          units
                        </span>
                      </p>
                    </div>

                    <div
                      className="h-2.5 overflow-hidden rounded-full bg-surface-muted"
                      role="progressbar"
                      aria-label={`${group} blood stock`}
                      aria-valuemin={0}
                      aria-valuemax={highestStock}
                      aria-valuenow={units}
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          units === 0
                            ? "bg-outline"
                            : isLow
                              ? "bg-warning"
                              : "bg-brand"
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Card>

      <p className="text-xs leading-5 text-content-muted">
        Stock figures reflect available, non-expired units reported by the
        LifeLink API. Confirm availability with the responsible blood bank
        before making clinical decisions.
      </p>
    </div>
  );
}
