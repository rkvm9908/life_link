import { useState } from "react";
import { useToast } from "../../../providers/ToastProvider";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  AlertCircle,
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
    if (data?.non_field_errors?.[0]) {
      return data.non_field_errors[0];
    }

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
  const styles: Record<BloodUnitStatus, string> = {
    available: "bg-emerald-50 text-emerald-700",
    reserved: "bg-blue-50 text-blue-700",
    used: "bg-slate-100 text-slate-600",
    expired: "bg-red-50 text-red-700",
    discarded: "bg-amber-50 text-amber-700",
  };

  const label = STATUSES.find((item) => item.value === status)?.label ?? status;

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {label}
    </span>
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

  function handleCreate(event: React.FormEvent<HTMLFormElement>) {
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
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-red-700">OPERATIONS</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Blood inventory
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            Monitor available units, manage stock records and keep track of
            upcoming expiry dates.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError("");
            setShowCreateForm(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-800 focus:outline-none focus:ring-4 focus:ring-red-100"
        >
          <Plus className="size-4" />
          Add blood unit
        </button>
      </section>

      {stockQuery.isError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <span>Stock summary could not be loaded.</span>
          <button
            type="button"
            onClick={() => void stockQuery.refetch()}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Available units
            </span>
            <span className="flex size-10 items-center justify-center rounded-xl bg-red-50 text-red-700">
              <Package className="size-5" />
            </span>
          </div>
          <p className="mt-4 text-3xl font-bold tabular-nums text-slate-950">
            {stockQuery.isPending ? "—" : totalUnits.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Non-expired units with available status
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Available volume
            </span>
            <span className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Droplet className="size-5" />
            </span>
          </div>
          <p className="mt-4 text-3xl font-bold tabular-nums text-slate-950">
            {stockQuery.isPending
              ? "—"
              : `${totalVolume.toLocaleString("en-IN")} ml`}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Total volume across all blood groups
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-amber-900">
              Expiring in 7 days
            </span>
            <span className="flex size-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <CalendarClock className="size-5" />
            </span>
          </div>
          <p className="mt-4 text-3xl font-bold tabular-nums text-amber-950">
            {expiringQuery.isPending
              ? "—"
              : (expiringQuery.data?.count ?? 0).toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-amber-800">
            Available units nearing expiry
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-950">Stock by blood group</h2>
            <p className="mt-1 text-xs text-slate-500">
              Only available, non-expired units are included.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void stockQuery.refetch()}
            disabled={stockQuery.isFetching}
            className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              className={`size-3.5 ${stockQuery.isFetching ? "animate-spin" : ""}`}
            />
            Refresh stock
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
          {BLOOD_GROUPS.map((group) => {
            const item = stock?.[group];

            return (
              <div
                key={group}
                className="rounded-xl border border-slate-100 bg-slate-50/80 p-4"
              >
                <span className="inline-flex rounded-lg bg-red-50 px-2.5 py-1 text-sm font-bold text-red-700">
                  {group}
                </span>
                <p className="mt-3 text-2xl font-bold tabular-nums text-slate-950">
                  {stockQuery.isPending ? "—" : (item?.units ?? 0)}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {stockQuery.isPending
                    ? "Loading"
                    : `${(item?.volume_ml ?? 0).toLocaleString("en-IN")} ml`}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-amber-200 bg-white shadow-sm">
        <div className="flex items-start gap-3 border-b border-amber-100 px-5 py-5 sm:px-6">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <AlertTriangle className="size-5" />
          </span>
          <div>
            <h2 className="font-bold text-slate-950">Expiry watch</h2>
            <p className="mt-1 text-xs text-slate-500">
              Available units expiring within the next 7 days.
            </p>
          </div>
        </div>

        {expiringQuery.isError ? (
          <div className="px-6 py-8 text-sm text-red-700">
            Expiry information could not be loaded.
            <button
              type="button"
              onClick={() => void expiringQuery.refetch()}
              className="ml-2 font-semibold underline"
            >
              Retry
            </button>
          </div>
        ) : expiringQuery.isPending ? (
          <div className="space-y-3 p-5">
            <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
            <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
          </div>
        ) : expiringQuery.data.results.length === 0 ? (
          <p className="px-6 py-8 text-sm text-slate-500">
            No available units are due to expire in the next 7 days.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {expiringQuery.data.results.map((unit) => (
              <div
                key={unit.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6"
              >
                <div className="flex items-center gap-3">
                  <span className="rounded-lg bg-red-50 px-3 py-2 text-sm font-bold text-red-700">
                    {unit.blood_group}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {unit.volume_ml.toLocaleString("en-IN")} ml ·{" "}
                      {COMPONENTS.find(
                        (component) => component.value === unit.component,
                      )?.label ?? unit.component}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Unit #{unit.id}
                    </p>
                  </div>
                </div>
                <p className="text-sm font-semibold text-amber-800">
                  Expires {formatDate(unit.expires_on)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
          <h2 className="font-bold text-slate-950">Blood unit records</h2>
          <p className="mt-1 text-xs text-slate-500">
            Search and filter inventory records. Changes are saved to the API.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <label>
              <span className="sr-only">Blood group filter</span>
              <select
                value={filters.blood_group}
                onChange={(event) =>
                  updateFilter("blood_group", event.target.value)
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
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
              <span className="sr-only">Component filter</span>
              <select
                value={filters.component}
                onChange={(event) =>
                  updateFilter("component", event.target.value)
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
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
              <span className="sr-only">Status filter</span>
              <select
                value={filters.status}
                onChange={(event) =>
                  updateFilter("status", event.target.value)
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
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
              <span className="mb-1.5 block text-xs font-semibold text-slate-500">
                Expires after
              </span>
              <input
                type="date"
                value={filters.expires_after}
                onChange={(event) =>
                  updateFilter("expires_after", event.target.value)
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
              />
            </label>

            <label>
              <span className="mb-1.5 block text-xs font-semibold text-slate-500">
                Expires before
              </span>
              <input
                type="date"
                value={filters.expires_before}
                onChange={(event) =>
                  updateFilter("expires_before", event.target.value)
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
              />
            </label>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 text-xs font-semibold text-slate-500 underline transition hover:text-red-700"
            >
              Clear all filters
            </button>
          )}
        </div>

        {unitsQuery.isError ? (
          <div
            role="alert"
            className="flex flex-col items-center px-6 py-16 text-center"
          >
            <AlertCircle className="size-8 text-red-600" />
            <h3 className="mt-4 font-semibold text-slate-900">
              Inventory could not be loaded
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Check your connection and try again.
            </p>
            <button
              type="button"
              onClick={() => void unitsQuery.refetch()}
              className="mt-5 rounded-xl bg-red-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800"
            >
              Try again
            </button>
          </div>
        ) : unitsQuery.isPending ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-12 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : unitsQuery.data.results.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Package className="mx-auto size-9 text-slate-300" />
            <h3 className="mt-4 font-semibold text-slate-900">
              No inventory records found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Add a blood unit or adjust your filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-6 py-4">Unit</th>
                    <th className="px-4 py-4">Component</th>
                    <th className="px-4 py-4">Volume</th>
                    <th className="px-4 py-4">Collected</th>
                    <th className="px-4 py-4">Expiry</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-6 py-4">Update status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {unitsQuery.data.results.map((unit) => (
                    <tr
                      key={unit.id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-6 py-4">
                        <span className="inline-flex rounded-lg bg-red-50 px-3 py-1.5 text-sm font-bold text-red-700">
                          {unit.blood_group}
                        </span>
                        <p className="mt-1 text-xs text-slate-500">
                          #{unit.id}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-sm font-medium text-slate-700">
                        {COMPONENTS.find(
                          (component) => component.value === unit.component,
                        )?.label ?? unit.component}
                      </td>

                      <td className="px-4 py-4 text-sm tabular-nums text-slate-700">
                        {unit.volume_ml.toLocaleString("en-IN")} ml
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {formatDate(unit.collected_on)}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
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
                            className="max-w-36 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-red-400 focus:ring-4 focus:ring-red-50 disabled:opacity-50"
                          >
                            {STATUSES.map((status) => (
                              <option
                                key={status.value}
                                value={status.value}
                              >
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

            <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-xs text-slate-500">
                Page {filters.page} · {unitsQuery.data.count} total units
                {unitsQuery.isFetching ? " · Updating..." : ""}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!unitsQuery.data.previous || unitsQuery.isFetching}
                  onClick={() =>
                    updateFilter("page", Math.max(1, filters.page - 1))
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </button>

                <button
                  type="button"
                  disabled={!unitsQuery.data.next || unitsQuery.isFetching}
                  onClick={() => updateFilter("page", filters.page + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="size-4" />
                </button>
              </div>
            </div>
          </>
        )}

        {statusMutation.isError && (
          <p role="alert" className="border-t border-red-100 bg-red-50 px-6 py-3 text-sm text-red-700">
            {getErrorMessage(statusMutation.error)}
          </p>
        )}
      </section>

      {showCreateForm && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"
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
            className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-red-700">
                  New inventory record
                </p>
                <h2
                  id="create-unit-title"
                  className="mt-2 text-xl font-bold text-slate-950"
                >
                  Add blood unit
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Register a collected unit in the blood bank inventory.
                </p>
              </div>

              <button
                type="button"
                aria-label="Close form"
                onClick={() => setShowCreateForm(false)}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Blood group
                  </span>
                  <select
                    required
                    value={form.blood_group}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        blood_group: event.target.value as CreateBloodUnitPayload["blood_group"],
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
                  >
                    {BLOOD_GROUPS.map((group) => (
                      <option key={group} value={group}>
                        {group}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Component
                  </span>
                  <select
                    required
                    value={form.component}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        component: event.target.value as BloodComponent,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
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
                <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Volume (ml)
                </span>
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
                  className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Collection date
                  </span>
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
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
                  />
                </label>

                <label>
                  <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Expiry date
                  </span>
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
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
                  />
                  <span className="mt-1 block text-xs text-slate-500">
                    Leave blank to use the backend component shelf-life rule.
                  </span>
                </label>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {formError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="rounded-xl bg-red-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {createMutation.isPending ? "Saving..." : "Save blood unit"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}