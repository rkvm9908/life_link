
import "./InventoryPage.css";
import { useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useToast } from "../../../providers/ToastProvider";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  AlertTriangle,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Droplet,
  Package,
  Plus,
  RefreshCw,
  X,
} from "lucide-react";

import { inventoryApi } from "../api/inventoryApi";
import { BLOOD_GROUPS } from "../types/inventory";
import type {
  BloodComponent,
  BloodUnitStatus,
  CreateBloodUnitPayload,
  InventoryFilters,
} from "../types/bloodInventory";

import { PageHeader } from "../../../components/common/PageHeader";
import { LoadingState } from "../../../components/common/LoadingState";
import { EmptyState } from "../../../components/common/EmptyState";
import { ErrorState } from "../../../components/common/ErrorState";
import { Card } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";

const COMPONENTS: { value: BloodComponent; label: string }[] = [
  { value: "whole_blood", label: "Whole blood" },
  { value: "rbc", label: "Red blood cells" },
  { value: "plasma", label: "Plasma" },
  { value: "platelets", label: "Platelets" },
];

const STATUSES: { value: BloodUnitStatus; label: string }[] = [
  { value: "available", label: "Available" },
  { value: "reserved", label: "Reserved" },
  { value: "used", label: "Used" },
  { value: "expired", label: "Expired" },
  { value: "discarded", label: "Discarded" },
];

const initialFilters: InventoryFilters = {
  page: 1,
  blood_group: "",
  component: "",
  status: "",
  expires_before: "",
  expires_after: "",
};

const fieldClass =
  "min-h-11 w-full rounded-xl border border-outline bg-surface px-3 py-2.5 text-sm text-content outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10";

const labelClass = "mb-1.5 block text-xs font-semibold text-content-secondary";

function getToday() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(value: string) {
  if (!value) return "—";

  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { detail?: string; non_field_errors?: string[] }
      | undefined;

    if (data?.detail) return data.detail;
    if (data?.non_field_errors?.[0]) return data.non_field_errors[0];

    if (error.response?.status === 400) {
      return "Please check the entered details and try again.";
    }

    if (error.response?.status === 403) {
      return "You do not have permission to perform this action.";
    }
  }

  return "Something went wrong. Please try again.";
}

function StatusBadge({ status }: { status: BloodUnitStatus }) {
  const variants: Record<
    BloodUnitStatus,
    "success" | "info" | "neutral" | "danger" | "warning"
  > = {
    available: "success",
    reserved: "info",
    used: "neutral",
    expired: "danger",
    discarded: "warning",
  };

  const label =
    STATUSES.find((item) => item.value === status)?.label ?? status;

  return (
    <Badge variant={variants[status]} dot>
      {label}
    </Badge>
  );
}

export function InventoryPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [filters, setFilters] = useState<InventoryFilters>(initialFilters);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formError, setFormError] = useState("");

  const [form, setForm] = useState({
    blood_group: "O+" as CreateBloodUnitPayload["blood_group"],
    component: "whole_blood" as BloodComponent,
    volume_ml: "450",
    collected_on: getToday(),
    expires_on: "",
  });

  const stockQuery = useQuery({
    queryKey: ["inventory-stock"],
    queryFn: inventoryApi.getStock,
    refetchInterval: 60_000,
  });

  const unitsQuery = useQuery({
    queryKey: ["inventory-units", filters],
    queryFn: () => inventoryApi.getUnits(filters),
  });

  const expiringQuery = useQuery({
    queryKey: ["inventory-expiring"],
    queryFn: () => inventoryApi.getExpiringUnits(7),
  });

  const createMutation = useMutation({
    mutationFn: inventoryApi.createUnit,
    onSuccess: async () => {
      setShowCreateForm(false);
      setFormError("");
      setForm({
        blood_group: "O+",
        component: "whole_blood",
        volume_ml: "450",
        collected_on: getToday(),
        expires_on: "",
      });

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["inventory-units"] }),
        queryClient.invalidateQueries({ queryKey: ["inventory-stock"] }),
        queryClient.invalidateQueries({ queryKey: ["inventory-expiring"] }),
        queryClient.invalidateQueries({ queryKey: ["public-blood-stock"] }),
      ]);

      showToast({
        type: "success",
        message: "Blood unit added successfully.",
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      setFormError(message);
      showToast({ type: "error", message });
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: number;
      status: BloodUnitStatus;
    }) => inventoryApi.updateStatus(id, status),
    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["inventory-units"] }),
        queryClient.invalidateQueries({ queryKey: ["inventory-stock"] }),
        queryClient.invalidateQueries({ queryKey: ["inventory-expiring"] }),
        queryClient.invalidateQueries({ queryKey: ["public-blood-stock"] }),
      ]);

      showToast({
        type: "success",
        message: `Blood unit status changed to ${variables.status}.`,
      });
    },
    onError: (error) => {
      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    },
  });

  const stock = stockQuery.data;

  const totalUnits = stock
    ? Object.values(stock).reduce((sum, item) => sum + item.units, 0)
    : 0;

  const totalVolume = stock
    ? Object.values(stock).reduce((sum, item) => sum + item.volume_ml, 0)
    : 0;

  function updateFilter<K extends keyof InventoryFilters>(
    key: K,
    value: InventoryFilters[K],
  ) {
    setFilters((current) => ({
      ...current,
      [key]: value,
      page: 1,
    }));
  }

  function clearFilters() {
    setFilters(initialFilters);
  }

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const volume = Number(form.volume_ml);

    if (!Number.isInteger(volume) || volume <= 0) {
      setFormError("Volume must be a positive whole number.");
      return;
    }

    if (form.collected_on > getToday()) {
      setFormError("Collection date cannot be in the future.");
      return;
    }

    if (form.expires_on && form.expires_on <= form.collected_on) {
      setFormError("Expiry date must be after the collection date.");
      return;
    }

    const payload: CreateBloodUnitPayload = {
      blood_group: form.blood_group,
      component: form.component,
      volume_ml: volume,
      collected_on: form.collected_on,
    };

    if (form.expires_on) {
      payload.expires_on = form.expires_on;
    }

    createMutation.mutate(payload);
  }

  const hasFilters =
    Boolean(filters.blood_group) ||
    Boolean(filters.component) ||
    Boolean(filters.status) ||
    Boolean(filters.expires_before) ||
    Boolean(filters.expires_after);

  return (
    <div className="inventory-page space-y-7 sm:space-y-8">
      <PageHeader
        eyebrow="Operations"
        title="Blood inventory"
        description="Monitor available units, manage stock records and track upcoming expiry dates."
        action={
          <Button
            size="lg"
            onClick={() => {
              setFormError("");
              setShowCreateForm(true);
            }}
            leftIcon={<Plus className="size-4" />}
          >
            Add blood unit
          </Button>
        }
      />

      {stockQuery.isError && (
        <ErrorState
          title="Stock summary could not be loaded"
          message="Please check your connection and try again."
          onRetry={() => void stockQuery.refetch()}
        />
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-content-secondary">
                Available units
              </p>
              <p className="mt-3 text-3xl font-bold tabular-nums text-content">
                {stockQuery.isPending ? "—" : totalUnits.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-content-muted">
                Non-expired units with available status
              </p>
            </div>
            <span className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <Package className="size-5" />
            </span>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-content-secondary">
                Available volume
              </p>
              <p className="mt-3 text-3xl font-bold tabular-nums text-content">
                {stockQuery.isPending
                  ? "—"
                  : `${totalVolume.toLocaleString("en-IN")} ml`}
              </p>
              <p className="mt-1 text-xs text-content-muted">
                Total volume across all blood groups
              </p>
            </div>
            <span className="flex size-11 items-center justify-center rounded-xl bg-info/10 text-info">
              <Droplet className="size-5" />
            </span>
          </div>
        </Card>

        <Card className="border-warning/30 bg-warning/5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-content-secondary">
                Expiring in 7 days
              </p>
              <p className="mt-3 text-3xl font-bold tabular-nums text-content">
                {expiringQuery.isPending
                  ? "—"
                  : (expiringQuery.data?.count ?? 0).toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-content-muted">
                Available units nearing expiry
              </p>
            </div>
            <span className="flex size-11 items-center justify-center rounded-xl bg-warning/10 text-warning">
              <CalendarClock className="size-5" />
            </span>
          </div>
        </Card>
      </section>

      <Card>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-content">Stock by blood group</h2>
            <p className="mt-1 text-xs text-content-muted">
              Only available, non-expired units are included.
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => void stockQuery.refetch()}
            loading={stockQuery.isFetching}
            leftIcon={!stockQuery.isFetching ? <RefreshCw className="size-3.5" /> : undefined}
          >
            Refresh stock
          </Button>
        </div>

        {stockQuery.isError ? (
          <div className="mt-5">
            <EmptyState
              title="Stock breakdown unavailable"
              description="Try refreshing the stock summary."
              icon={<Package className="size-7" />}
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void stockQuery.refetch()}
                >
                  Retry
                </Button>
              }
            />
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
            {BLOOD_GROUPS.map((group) => {
              const item = stock?.[group];

              return (
                <div
                  key={group}
                  className="rounded-xl border border-outline bg-surface-muted/40 p-4 transition hover:border-brand/30"
                >
                  <span className="inline-flex rounded-lg bg-brand-soft px-2.5 py-1 text-sm font-bold text-brand">
                    {group}
                  </span>
                  <p className="mt-3 text-2xl font-bold tabular-nums text-content">
                    {stockQuery.isPending ? "—" : (item?.units ?? 0)}
                  </p>
                  <p className="mt-1 text-[11px] text-content-muted">
                    {stockQuery.isPending
                      ? "Loading"
                      : `${(item?.volume_ml ?? 0).toLocaleString("en-IN")} ml`}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card padding="none" className="overflow-hidden">
        <div className="flex items-start gap-3 border-b border-outline px-5 py-5 sm:px-6">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-warning/10 text-warning">
            <AlertTriangle className="size-5" />
          </span>
          <div>
            <h2 className="font-bold text-content">Expiry watch</h2>
            <p className="mt-1 text-xs text-content-muted">
              Available units expiring within the next 7 days.
            </p>
          </div>
        </div>

        {expiringQuery.isError ? (
          <div className="p-5">
            <ErrorState
              title="Expiry information unavailable"
              message="We couldn't load upcoming expiry records."
              onRetry={() => void expiringQuery.refetch()}
            />
          </div>
        ) : expiringQuery.isPending ? (
          <LoadingState message="Loading expiry records..." />
        ) : expiringQuery.data.results.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="No upcoming expiries"
              description="No available units are due to expire in the next 7 days."
              icon={<CalendarClock className="size-7" />}
            />
          </div>
        ) : (
          <div className="divide-y divide-outline">
            {expiringQuery.data.results.map((unit) => (
              <div
                key={unit.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition hover:bg-surface-muted/40 sm:px-6"
              >
                <div className="flex items-center gap-3">
                  <span className="rounded-lg bg-brand-soft px-3 py-2 text-sm font-bold text-brand">
                    {unit.blood_group}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-content">
                      {unit.volume_ml.toLocaleString("en-IN")} ml ·{" "}
                      {COMPONENTS.find(
                        (component) => component.value === unit.component,
                      )?.label ?? unit.component}
                    </p>
                    <p className="mt-1 text-xs text-content-muted">
                      Unit #{unit.id}
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-xs text-content-muted">Expiry date</p>
                  <p className="mt-1 text-sm font-semibold text-warning">
                    {formatDate(unit.expires_on)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card padding="none" className="overflow-hidden">
        <div className="border-b border-outline px-5 py-5 sm:px-6">
          <div>
            <h2 className="font-bold text-content">Blood unit records</h2>
            <p className="mt-1 text-xs text-content-muted">
              Search and filter inventory records. Changes are saved to the API.
            </p>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <label>
              <span className={labelClass}>Blood group</span>
              <select
                value={filters.blood_group}
                onChange={(event) =>
                  updateFilter("blood_group", event.target.value)
                }
                className={fieldClass}
              >
                <option value="">All blood groups</option>
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className={labelClass}>Component</span>
              <select
                value={filters.component}
                onChange={(event) =>
                  updateFilter("component", event.target.value)
                }
                className={fieldClass}
              >
                <option value="">All components</option>
                {COMPONENTS.map((component) => (
                  <option key={component.value} value={component.value}>
                    {component.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className={labelClass}>Status</span>
              <select
                value={filters.status}
                onChange={(event) =>
                  updateFilter("status", event.target.value)
                }
                className={fieldClass}
              >
                <option value="">All statuses</option>
                {STATUSES.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className={labelClass}>Expires after</span>
              <input
                type="date"
                value={filters.expires_after}
                onChange={(event) =>
                  updateFilter("expires_after", event.target.value)
                }
                className={fieldClass}
              />
            </label>

            <label>
              <span className={labelClass}>Expires before</span>
              <input
                type="date"
                value={filters.expires_before}
                onChange={(event) =>
                  updateFilter("expires_before", event.target.value)
                }
                className={fieldClass}
              />
            </label>
          </div>

          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              leftIcon={<X className="size-3.5" />}
              className="mt-3"
            >
              Clear all filters
            </Button>
          )}
        </div>

        {unitsQuery.isError ? (
          <div className="p-5 sm:p-8">
            <ErrorState
              title="Inventory could not be loaded"
              message="Check your connection and try again."
              onRetry={() => void unitsQuery.refetch()}
            />
          </div>
        ) : unitsQuery.isPending ? (
          <LoadingState message="Loading blood unit records..." />
        ) : unitsQuery.data.results.length === 0 ? (
          <div className="p-5 sm:p-8">
            <EmptyState
              title="No inventory records found"
              description="Add a blood unit or adjust your filters."
              icon={<Package className="size-7" />}
              action={
                hasFilters ? (
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => setShowCreateForm(true)}
                    leftIcon={<Plus className="size-4" />}
                  >
                    Add blood unit
                  </Button>
                )
              }
            />
          </div>
        ) : (
          <>
            {/* Mobile card layout */}
            <div className="space-y-3 p-3 sm:hidden">
              {unitsQuery.data.results.map((unit) => (
                <article
                  key={unit.id}
                  className="rounded-2xl border border-outline bg-surface p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-lg font-bold text-brand">
                        {unit.blood_group}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-content">
                          {COMPONENTS.find(
                            (component) => component.value === unit.component,
                          )?.label ?? unit.component}
                        </p>
                        <p className="mt-1 text-xs text-content-muted">
                          Unit #{unit.id}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={unit.status} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-surface-muted/50 p-3">
                    <div>
                      <p className="text-[11px] font-medium text-content-muted">
                        Volume
                      </p>
                      <p className="mt-1 text-sm font-semibold text-content">
                        {unit.volume_ml.toLocaleString("en-IN")} ml
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-content-muted">
                        Collected date
                      </p>
                      <p className="mt-1 text-sm font-semibold text-content">
                        {formatDate(unit.collected_on)}
                      </p>
                    </div>
                    <div className="col-span-2 border-t border-outline pt-3">
                      <p className="text-[11px] font-medium text-content-muted">
                        Expiry date
                      </p>
                      <p className="mt-1 text-sm font-semibold text-content">
                        {formatDate(unit.expires_on)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block">
                      <span className={labelClass}>Update status</span>
                      <select
                        aria-label={`Update status for blood unit ${unit.id}`}
                        value={unit.status}
                        disabled={
                          statusMutation.isPending &&
                          statusMutation.variables?.id === unit.id
                        }
                        onChange={(event) =>
                          statusMutation.mutate({
                            id: unit.id,
                            status: event.target.value as BloodUnitStatus,
                          })
                        }
                        className={fieldClass}
                      >
                        {STATUSES.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    {statusMutation.isPending &&
                      statusMutation.variables?.id === unit.id && (
                        <p className="mt-1.5 text-xs text-content-muted">
                          Updating status...
                        </p>
                      )}
                  </div>
                </article>
              ))}
            </div>

            {/* Desktop table layout */}
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-surface-muted/70">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-content-muted">
                    <th className="px-6 py-4">Unit</th>
                    <th className="px-4 py-4">Component</th>
                    <th className="px-4 py-4">Volume</th>
                    <th className="px-4 py-4">Collected</th>
                    <th className="px-4 py-4">Expiry</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-6 py-4">Update status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-outline">
                  {unitsQuery.data.results.map((unit) => (
                    <tr
                      key={unit.id}
                      className="transition-colors hover:bg-surface-muted/40"
                    >
                      <td className="px-6 py-4">
                        <span className="inline-flex rounded-lg bg-brand-soft px-3 py-1.5 text-sm font-bold text-brand">
                          {unit.blood_group}
                        </span>
                        <p className="mt-1 text-xs text-content-muted">
                          #{unit.id}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-sm font-medium text-content">
                        {COMPONENTS.find(
                          (component) => component.value === unit.component,
                        )?.label ?? unit.component}
                      </td>

                      <td className="px-4 py-4 text-sm tabular-nums text-content">
                        {unit.volume_ml.toLocaleString("en-IN")} ml
                      </td>

                      <td className="px-4 py-4 text-sm text-content-secondary">
                        {formatDate(unit.collected_on)}
                      </td>

                      <td className="px-4 py-4 text-sm text-content-secondary">
                        {formatDate(unit.expires_on)}
                      </td>

                      <td className="px-4 py-4">
                        <StatusBadge status={unit.status} />
                      </td>

                      <td className="px-6 py-4">
                        <label>
                          <span className="sr-only">
                            Update status for unit {unit.id}
                          </span>
                          <select
                            value={unit.status}
                            disabled={
                              statusMutation.isPending &&
                              statusMutation.variables?.id === unit.id
                            }
                            onChange={(event) =>
                              statusMutation.mutate({
                                id: unit.id,
                                status: event.target.value as BloodUnitStatus,
                              })
                            }
                            className="min-h-9 max-w-36 rounded-lg border border-outline bg-surface px-2.5 py-2 text-xs font-medium text-content outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:opacity-50"
                          >
                            {STATUSES.map((status) => (
                              <option key={status.value} value={status.value}>
                                {status.label}
                              </option>
                            ))}
                          </select>
                        </label>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-outline px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-xs text-content-muted">
                Page {filters.page} · {unitsQuery.data.count} total units
                {unitsQuery.isFetching ? " · Updating..." : ""}
              </p>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!unitsQuery.data.previous || unitsQuery.isFetching}
                  onClick={() =>
                    updateFilter("page", Math.max(1, filters.page - 1))
                  }
                  leftIcon={<ChevronLeft className="size-4" />}
                >
                  Previous
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={!unitsQuery.data.next || unitsQuery.isFetching}
                  onClick={() => updateFilter("page", filters.page + 1)}
                  rightIcon={<ChevronRight className="size-4" />}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}

        {statusMutation.isError && (
          <div
            role="alert"
            className="border-t border-danger/20 bg-danger/5 px-5 py-3 text-sm text-danger"
          >
            {getErrorMessage(statusMutation.error)}
          </div>
        )}
      </Card>

      {showCreateForm &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm sm:p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setShowCreateForm(false);
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="create-unit-title"
              className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-xl overflow-y-auto rounded-2xl border border-outline bg-surface p-5 shadow-2xl sm:max-h-[calc(100dvh-2rem)] sm:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
                    New inventory record
                  </p>
                  <h2
                    id="create-unit-title"
                    className="mt-2 text-xl font-bold text-content"
                  >
                    Add blood unit
                  </h2>
                  <p className="mt-1 text-sm text-content-secondary">
                    Register a collected unit in the blood bank inventory.
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Close form"
                  onClick={() => setShowCreateForm(false)}
                  className="rounded-xl p-2 text-content-muted transition hover:bg-surface-muted hover:text-content"
                >
                  <X className="size-5" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label>
                    <span className={labelClass}>Blood group</span>
                    <select
                      required
                      value={form.blood_group}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          blood_group: event.target.value as CreateBloodUnitPayload["blood_group"],
                        }))
                      }
                      className={fieldClass}
                    >
                      {BLOOD_GROUPS.map((group) => (
                        <option key={group} value={group}>
                          {group}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    <span className={labelClass}>Component</span>
                    <select
                      required
                      value={form.component}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          component: event.target.value as BloodComponent,
                        }))
                      }
                      className={fieldClass}
                    >
                      {COMPONENTS.map((component) => (
                        <option key={component.value} value={component.value}>
                          {component.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className={labelClass}>Volume (ml)</span>
                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={form.volume_ml}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        volume_ml: event.target.value,
                      }))
                    }
                    className={fieldClass}
                    placeholder="450"
                  />
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label>
                    <span className={labelClass}>Collection date</span>
                    <input
                      required
                      type="date"
                      max={getToday()}
                      value={form.collected_on}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          collected_on: event.target.value,
                        }))
                      }
                      className={fieldClass}
                    />
                  </label>

                  <label>
                    <span className={labelClass}>Expiry date</span>
                    <input
                      type="date"
                      min={form.collected_on}
                      value={form.expires_on}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          expires_on: event.target.value,
                        }))
                      }
                      className={fieldClass}
                    />
                    <span className="mt-1.5 block text-xs leading-5 text-content-muted">
                      Leave blank to use the backend component shelf-life rule.
                    </span>
                  </label>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger"
                  >
                    {formError}
                  </div>
                )}

                <div className="flex flex-col-reverse gap-3 border-t border-outline pt-5 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCreateForm(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    loading={createMutation.isPending}
                    leftIcon={!createMutation.isPending ? <Plus className="size-4" /> : undefined}
                  >
                    Save blood unit
                  </Button>
                </div>
              </form>
            </section>
          </div>,
          document.body,
        )}
    </div>
  );
}
