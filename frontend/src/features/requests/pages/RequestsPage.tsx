import { useState, type FormEvent } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  Droplet,
  FilePlus2,
  Hospital,
  LoaderCircle,
  X,
  XCircle,
} from "lucide-react";

import { bloodRequestsApi } from "../api/bloodRequestsApi";
import { getApiErrorMessage } from "../../auth/utils/authErrors";
import { useAuth } from "../../auth/hooks/useAuth";
import { useToast } from "../../../providers/ToastProvider";
import { BLOOD_GROUPS } from "../../inventory/types/inventory";

import type {
  BloodRequest,
  CreateRequestPayload,
  RequestFilters,
  RequestStatus,
  RequestUrgency,
} from "../types/bloodRequests";
import type { BloodComponent } from "../../inventory/types/bloodInventory";

const COMPONENTS: {
  value: BloodComponent;
  label: string;
}[] = [
  { value: "whole_blood", label: "Whole blood" },
  { value: "rbc", label: "Red blood cells" },
  { value: "plasma", label: "Plasma" },
  { value: "platelets", label: "Platelets" },
];

const STATUS_OPTIONS: {
  value: RequestStatus;
  label: string;
}[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "partially_fulfilled", label: "Partially fulfilled" },
  { value: "fulfilled", label: "Fulfilled" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];

const URGENCY_OPTIONS: {
  value: RequestUrgency;
  label: string;
}[] = [
  { value: "routine", label: "Routine" },
  { value: "urgent", label: "Urgent" },
  { value: "emergency", label: "Emergency" },
];

const initialFilters: RequestFilters = {
  page: 1,
  status: "",
  blood_group: "",
  urgency: "",
};

function getToday(): string {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function statusLabel(status: RequestStatus): string {
  return STATUS_OPTIONS.find((item) => item.value === status)?.label
    ?? status.replaceAll("_", " ");
}

function StatusBadge({ status }: { status: RequestStatus }) {
  const styles: Record<RequestStatus, string> = {
    pending: "bg-amber-50 text-amber-700",
    approved: "bg-blue-50 text-blue-700",
    partially_fulfilled: "bg-violet-50 text-violet-700",
    fulfilled: "bg-emerald-50 text-emerald-700",
    rejected: "bg-red-50 text-red-700",
    cancelled: "bg-slate-100 text-slate-600",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {statusLabel(status)}
    </span>
  );
}

function UrgencyBadge({ urgency }: { urgency: RequestUrgency }) {
  const styles: Record<RequestUrgency, string> = {
    routine: "bg-slate-100 text-slate-600",
    urgent: "bg-orange-50 text-orange-700",
    emergency: "bg-red-50 text-red-700",
  };

  const label = urgency.charAt(0).toUpperCase() + urgency.slice(1);

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[urgency]}`}
    >
      {label}
    </span>
  );
}

function RequestCard({
  request,
  isStaff,
  currentUserId,
  isWorking,
  onAction,
}: {
  request: BloodRequest;
  isStaff: boolean;
  currentUserId: number | undefined;
  isWorking: boolean;
  onAction: (
    action: "approve" | "reject" | "fulfil" | "cancel",
    request: BloodRequest,
  ) => void;
}) {
  const canCancel =
    !isStaff &&
    request.requested_by === currentUserId &&
    request.status === "pending";

  const canReview = isStaff && request.status === "pending";

  const canFulfil =
    isStaff &&
    (request.status === "approved" ||
      request.status === "partially_fulfilled");

  const progress = Math.min(
    100,
    (request.fulfilled_volume_ml / request.requested_volume_ml) * 100,
  );

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-slate-300">
      <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700">
            <Droplet className="size-6" />
          </span>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-slate-950">
                Request #{request.id}
              </h2>
              <StatusBadge status={request.status} />
            </div>

            <p className="mt-1 text-sm text-slate-500">
              {request.hospital_name}
            </p>

            {isStaff && (
              <p className="mt-1 text-xs text-slate-400">
                Requested by {request.requested_by_name}
              </p>
            )}
          </div>
        </div>

        <UrgencyBadge urgency={request.urgency} />
      </div>

      <div className="grid gap-5 px-5 py-5 sm:grid-cols-2 lg:grid-cols-4 sm:px-6">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Blood group
          </p>
          <p className="mt-1.5 text-lg font-bold text-slate-950">
            {request.blood_group}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500">
            Component
          </p>
          <p className="mt-1.5 text-sm font-semibold text-slate-900">
            {COMPONENTS.find(
              (item) => item.value === request.component,
            )?.label ?? request.component}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500">
            Requested volume
          </p>
          <p className="mt-1.5 text-sm font-semibold text-slate-900">
            {request.requested_volume_ml.toLocaleString("en-IN")} ml
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500">
            Required by
          </p>
          <p className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <CalendarDays className="size-4 text-slate-400" />
            {formatDate(request.required_by)}
          </p>
        </div>
      </div>

      <div className="px-5 pb-5 sm:px-6">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-500">
            Fulfilment progress
          </span>
          <span className="font-semibold tabular-nums text-slate-800">
            {request.fulfilled_volume_ml.toLocaleString("en-IN")} /{" "}
            {request.requested_volume_ml.toLocaleString("en-IN")} ml
          </span>
        </div>

        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-label={`Request ${request.id} fulfilment`}
          aria-valuemin={0}
          aria-valuemax={request.requested_volume_ml}
          aria-valuenow={request.fulfilled_volume_ml}
        >
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {request.reason && (
        <div className="mx-5 mb-5 rounded-xl bg-slate-50 px-4 py-3 sm:mx-6">
          <p className="text-xs font-semibold text-slate-500">
            Request reason
          </p>
          <p className="mt-1 text-sm leading-6 text-slate-700">
            {request.reason}
          </p>
        </div>
      )}

      {request.rejection_reason && (
        <div className="mx-5 mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 sm:mx-6">
          <p className="text-xs font-semibold text-red-700">
            Rejection reason
          </p>
          <p className="mt-1 text-sm text-red-700">
            {request.rejection_reason}
          </p>
        </div>
      )}

      <details className="border-t border-slate-100">
        <summary className="cursor-pointer px-5 py-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 sm:px-6">
          View request timeline and allocations
        </summary>

        <div className="grid gap-6 bg-slate-50/70 px-5 py-5 sm:grid-cols-2 sm:px-6">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Timeline
            </h3>

            {request.events.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                No timeline events available.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {request.events.map((event) => (
                  <div key={event.id} className="flex gap-3">
                    <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 ring-1 ring-slate-200">
                      <Clock3 className="size-3.5" />
                    </span>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold capitalize text-slate-800">
                        {event.action.replaceAll("_", " ")}
                      </p>
                      {event.note && (
                        <p className="mt-0.5 text-xs leading-5 text-slate-500">
                          {event.note}
                        </p>
                      )}
                      <p className="mt-1 text-xs text-slate-400">
                        {event.actor_name ?? "System"} ·{" "}
                        {formatDateTime(event.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Allocated blood units
            </h3>

            {request.allocations.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                No units allocated yet.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {request.allocations.map((allocation) => (
                  <div
                    key={allocation.id}
                    className="rounded-xl border border-slate-200 bg-white p-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-slate-800">
                        Unit #{allocation.blood_unit}
                      </p>
                      <span className="text-sm font-bold text-slate-900">
                        {allocation.allocated_volume_ml} ml
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {allocation.blood_group} · {allocation.component}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Expires {formatDate(allocation.expires_on)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </details>

      {(canReview || canFulfil || canCancel) && (
        <div className="flex flex-wrap gap-2 border-t border-slate-100 px-5 py-4 sm:px-6">
          {canReview && (
            <>
              <button
                type="button"
                disabled={isWorking}
                onClick={() => onAction("approve", request)}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50"
              >
                <CheckCircle2 className="size-4" />
                Approve
              </button>

              <button
                type="button"
                disabled={isWorking}
                onClick={() => onAction("reject", request)}
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
              >
                <XCircle className="size-4" />
                Reject
              </button>
            </>
          )}

          {canFulfil && (
            <button
              type="button"
              disabled={isWorking}
              onClick={() => onAction("fulfil", request)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-50"
            >
              <CheckCircle2 className="size-4" />
              Fulfil from stock
            </button>
          )}

          {canCancel && (
            <button
              type="button"
              disabled={isWorking}
              onClick={() => onAction("cancel", request)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <X className="size-4" />
              Cancel request
            </button>
          )}
        </div>
      )}
    </article>
  );
}

export function RequestsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const isStaff = user?.role === "staff" || user?.role === "admin";
  const isRecipient = user?.role === "recipient";

  const [filters, setFilters] = useState<RequestFilters>(initialFilters);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [rejectingRequest, setRejectingRequest] =
    useState<BloodRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [pageError, setPageError] = useState("");

  const [form, setForm] = useState<CreateRequestPayload>({
    hospital: 0,
    blood_group: "O+",
    component: "rbc",
    requested_volume_ml: 450,
    urgency: "routine",
    required_by: getToday(),
    reason: "",
  });

  const requestsQuery = useQuery({
    queryKey: ["blood-requests", filters],
    queryFn: () => bloodRequestsApi.getRequests(filters),
  });

  const hospitalsQuery = useQuery({
    queryKey: ["hospital-directory"],
    queryFn: bloodRequestsApi.getHospitals,
    enabled: isRecipient && showCreateForm,
  });

  const invalidateRequests = async () => {
    await queryClient.invalidateQueries({
      queryKey: ["blood-requests"],
    });
    await queryClient.invalidateQueries({
      queryKey: ["public-blood-stock"],
    });
    await queryClient.invalidateQueries({
      queryKey: ["inventory-stock"],
    });
    await queryClient.invalidateQueries({
      queryKey: ["inventory-units"],
    });
  };

  const createMutation = useMutation({
    mutationFn: bloodRequestsApi.createRequest,
    onSuccess: async () => {
      setShowCreateForm(false);
      setPageError("");
      setForm({
        hospital: 0,
        blood_group: "O+",
        component: "rbc",
        requested_volume_ml: 450,
        urgency: "routine",
        required_by: getToday(),
        reason: "",
      });

      await invalidateRequests();
      showToast({
        type: "success",
        message: "Request submitted successfully.",
        });
    },
    onError: (error) => {
      const message = getApiErrorMessage(
        error,
        "Unable to create the request.",
      );
      setPageError(message);
      showToast({
        type: "error",
        message:message,
        });
    },
  });

  const workflowMutation = useMutation({
    mutationFn: async ({
      action,
      request,
      reason,
    }: {
      action: "approve" | "reject" | "fulfil" | "cancel";
      request: BloodRequest;
      reason?: string;
    }) => {
      switch (action) {
        case "approve":
          return bloodRequestsApi.approveRequest(request.id);
        case "reject":
          return bloodRequestsApi.rejectRequest(
            request.id,
            reason ?? "",
          );
        case "fulfil":
          return bloodRequestsApi.fulfilRequest(request.id);
        case "cancel":
          return bloodRequestsApi.cancelRequest(request.id);
      }
    },
    onSuccess: async (_data, variables) => {
      setPageError("");
      setRejectingRequest(null);
      setRejectionReason("");

      await invalidateRequests();

      const messages = {
        approve: "Request approved successfully.",
        reject: "Request rejected successfully.",
        fulfil: "Request fulfilled successfully.",
        cancel: "Request cancelled successfully.",
      };

      showToast({
        type: "success",
        message: messages[variables.action]
      });
    },
    onError: (error) => {
      const message = getApiErrorMessage(
        error,
        "The request action could not be completed.",
      );
      setPageError(message);
      showToast({
        type: "error",
        message: message
      });
    },
  });

  function updateFilter<K extends keyof RequestFilters>(
    key: K,
    value: RequestFilters[K],
  ) {
    setFilters((current) => ({
      ...current,
      [key]: value,
      page: 1,
    }));
  }

  function handleAction(
    action: "approve" | "reject" | "fulfil" | "cancel",
    request: BloodRequest,
  ) {
    setPageError("");

    if (action === "reject") {
      setRejectingRequest(request);
      setRejectionReason("");
      return;
    }

    const confirmation: Record<"approve" | "fulfil" | "cancel", string> = {
      approve: `Approve request #${request.id}?`,
      fulfil: `Allocate available stock to request #${request.id}?`,
      cancel: `Cancel request #${request.id}?`,
    };

    if (!window.confirm(confirmation[action])) return;

    workflowMutation.mutate({ action, request });
  }

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPageError("");

    if (!form.hospital) {
      setPageError("Please select a hospital.");
      return;
    }

    createMutation.mutate(form);
  }

  function handleReject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!rejectingRequest || !rejectionReason.trim()) return;

    workflowMutation.mutate({
      action: "reject",
      request: rejectingRequest,
      reason: rejectionReason.trim(),
    });
  }

  const requests = requestsQuery.data?.results ?? [];

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-red-700">
            REQUEST MANAGEMENT
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Blood requests
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            {isStaff
              ? "Review requests, manage approvals and allocate available blood stock."
              : "Create a blood request and follow its progress through every stage."}
          </p>
        </div>

        {isRecipient && (
          <button
            type="button"
            onClick={() => {
              setPageError("");
              setShowCreateForm(true);
            }}
            className="inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-red-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-800"
          >
            <FilePlus2 className="size-4" />
            New blood request
          </button>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total requests
            </p>
            <ClipboardList className="size-5 text-slate-400" />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-950">
            {requestsQuery.data?.count ?? "—"}
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Pending on this page
            </p>
            <Clock3 className="size-5 text-amber-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-950">
            {requests.filter((item) => item.status === "pending").length}
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Fulfilled on this page
            </p>
            <CheckCircle2 className="size-5 text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-950">
            {requests.filter((item) => item.status === "fulfilled").length}
          </p>
        </article>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">
              Filter requests
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Filters are applied by the API.
            </p>
          </div>

          {(filters.status || filters.blood_group || filters.urgency) && (
            <button
              type="button"
              onClick={() => setFilters(initialFilters)}
              className="w-fit text-sm font-semibold text-red-700 hover:text-red-800"
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <label>
            <span className="sr-only">Request status</span>
            <select
              value={filters.status}
              onChange={(event) => updateFilter("status", event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr-only">Blood group</span>
            <select
              value={filters.blood_group}
              onChange={(event) =>
                updateFilter("blood_group", event.target.value)
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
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
            <span className="sr-only">Urgency</span>
            <select
              value={filters.urgency}
              onChange={(event) => updateFilter("urgency", event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
            >
              <option value="">All urgency levels</option>
              {URGENCY_OPTIONS.map((urgency) => (
                <option key={urgency.value} value={urgency.value}>
                  {urgency.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {pageError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 size-5 shrink-0" />
          <p>{pageError}</p>
          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setPageError("")}
            className="ml-auto rounded p-1 hover:bg-red-100"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-950">
              {isStaff ? "Incoming requests" : "Your requests"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {requestsQuery.isFetching
                ? "Updating request records..."
                : "Request records from the LifeLink API"}
            </p>
          </div>
        </div>

        {requestsQuery.isError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-14 text-center">
            <AlertCircle className="mx-auto size-9 text-red-600" />
            <h3 className="mt-4 font-semibold text-red-900">
              Requests could not be loaded
            </h3>
            <p className="mt-1 text-sm text-red-700">
              Check your connection and try again.
            </p>
            <button
              type="button"
              onClick={() => void requestsQuery.refetch()}
              className="mt-5 rounded-xl bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800"
            >
              Try again
            </button>
          </div>
        ) : requestsQuery.isPending ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-56 animate-pulse rounded-2xl bg-slate-100"
              />
            ))}
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <ClipboardList className="size-7" />
            </span>
            <h3 className="mt-4 font-semibold text-slate-900">
              No requests found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {isRecipient
                ? "Create a request when you need blood support."
                : "There are no requests matching these filters."}
            </p>
          </div>
        ) : (
          <>
            {requests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                isStaff={isStaff}
                currentUserId={user?.id}
                isWorking={workflowMutation.isPending}
                onAction={handleAction}
              />
            ))}

            <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center">
              <p className="text-xs text-slate-500">
                {requestsQuery.data?.count ?? 0} total records · Page{" "}
                {filters.page}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={
                    !requestsQuery.data?.previous ||
                    requestsQuery.isFetching
                  }
                  onClick={() =>
                    updateFilter("page", Math.max(1, filters.page - 1))
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </button>

                <button
                  type="button"
                  disabled={
                    !requestsQuery.data?.next ||
                    requestsQuery.isFetching
                  }
                  onClick={() => updateFilter("page", filters.page + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="size-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {showCreateForm && isRecipient && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-request-title"
            className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-red-700">
                  New request
                </p>
                <h2
                  id="create-request-title"
                  className="mt-2 text-xl font-bold text-slate-950"
                >
                  Request blood support
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Submit the required details for the blood bank to review.
                </p>
              </div>

              <button
                type="button"
                aria-label="Close form"
                onClick={() => setShowCreateForm(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-6 space-y-5">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Hospital / blood bank
                </span>

                <span className="relative block">
                  <Hospital className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

                  <select
                    required
                    value={form.hospital || ""}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        hospital: Number(event.target.value),
                      }))
                    }
                    disabled={
                      hospitalsQuery.isPending || hospitalsQuery.isError
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50 disabled:bg-slate-50"
                  >
                    <option value="">
                      {hospitalsQuery.isPending
                        ? "Loading hospitals..."
                        : "Select a hospital"}
                    </option>

                    {(hospitalsQuery.data?.results ?? []).map((hospital) => (
                      <option key={hospital.id} value={hospital.id}>
                        {hospital.name} — {hospital.city}
                      </option>
                    ))}
                  </select>
                </span>

                {hospitalsQuery.isError && (
                  <span className="mt-1 block text-xs text-red-600">
                    Hospital directory could not be loaded. Close and reopen
                    the form to retry.
                  </span>
                )}

                {hospitalsQuery.data?.results.length === 0 && (
                  <span className="mt-1 block text-xs text-amber-700">
                    No active hospitals are currently available.
                  </span>
                )}
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Blood group
                  </span>
                  <select
                    value={form.blood_group}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        blood_group: event.target.value as CreateRequestPayload["blood_group"],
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
                    Blood component
                  </span>
                  <select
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

              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Required volume (ml)
                  </span>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={form.requested_volume_ml}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        requested_volume_ml: Number(event.target.value),
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
                  />
                </label>

                <label>
                  <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Required by
                  </span>
                  <input
                    type="date"
                    min={getToday()}
                    required
                    value={form.required_by}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        required_by: event.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
                  />
                </label>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Urgency
                </span>
                <select
                  value={form.urgency}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      urgency: event.target.value as RequestUrgency,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
                >
                  {URGENCY_OPTIONS.map((urgency) => (
                    <option key={urgency.value} value={urgency.value}>
                      {urgency.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Reason / additional information
                </span>
                <textarea
                  rows={3}
                  value={form.reason}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      reason: event.target.value,
                    }))
                  }
                  placeholder="Provide relevant information for the blood bank..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none placeholder:text-slate-400 focus:border-red-400 focus:ring-4 focus:ring-red-50"
                />
              </label>

              {pageError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {pageError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    createMutation.isPending ||
                    hospitalsQuery.isPending ||
                    (hospitalsQuery.data?.results.length ?? 0) === 0
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {createMutation.isPending && (
                    <LoaderCircle className="size-4 animate-spin" />
                  )}
                  {createMutation.isPending
                    ? "Submitting..."
                    : "Submit request"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {rejectingRequest && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-request-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="reject-request-title"
              className="text-xl font-bold text-slate-950"
            >
              Reject request #{rejectingRequest.id}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              A rejection reason is required and will be visible in the request
              timeline.
            </p>

            <form onSubmit={handleReject} className="mt-5 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Rejection reason
                </span>
                <textarea
                  required
                  autoFocus
                  rows={4}
                  value={rejectionReason}
                  onChange={(event) =>
                    setRejectionReason(event.target.value)
                  }
                  placeholder="Explain why this request cannot be approved..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
                />
              </label>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setRejectingRequest(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Back
                </button>

                <button
                  type="submit"
                  disabled={
                    !rejectionReason.trim() ||
                    workflowMutation.isPending
                  }
                  className="rounded-xl bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
                >
                  {workflowMutation.isPending
                    ? "Rejecting..."
                    : "Confirm rejection"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}