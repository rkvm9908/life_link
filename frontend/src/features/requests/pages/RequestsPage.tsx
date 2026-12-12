
import "./RequestsPage.css";
import { useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle, CalendarDays, Check,
  CheckCircle2, ChevronLeft, ChevronRight, Clock3, Droplet,
  FilePlus2, Layers3, ListFilter, PackageCheck,
  RotateCcw, ShieldCheck, X, XCircle, Activity,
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

import { PageHeader } from "../../../components/common/PageHeader";
import { LoadingState } from "../../../components/common/LoadingState";
import { EmptyState } from "../../../components/common/EmptyState";
import { ErrorState } from "../../../components/common/ErrorState";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { FormField } from "../../../components/ui/FormField";

const COMPONENTS: { value: BloodComponent; label: string }[] = [
  { value: "whole_blood", label: "Whole blood" },
  { value: "rbc", label: "Red blood cells" },
  { value: "plasma", label: "Plasma" },
  { value: "platelets", label: "Platelets" },
];

const STATUS_OPTIONS: { value: RequestStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "partially_fulfilled", label: "Partially fulfilled" },
  { value: "fulfilled", label: "Fulfilled" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];

const URGENCY_OPTIONS: { value: RequestUrgency; label: string }[] = [
  { value: "routine", label: "Routine" },
  { value: "urgent", label: "Urgent" },
  { value: "emergency", label: "Emergency" },
];

const INITIAL_FILTERS: RequestFilters = {
  page: 1,
  status: "",
  blood_group: "",
  urgency: "",
};

const INITIAL_FORM: CreateRequestPayload = {
  hospital: 0,
  blood_group: "O+",
  component: "rbc",
  requested_volume_ml: 450,
  urgency: "routine",
  required_by: getToday(),
  reason: "",
};

function getToday() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

/**
 * Safely parses both date-only values (YYYY-MM-DD)
 * and ISO date-time values returned by the API.
 */
function parseDateValue(value?: string | null): Date | null {
  if (!value || typeof value !== "string") {
    return null;
  }

  const normalized = value.trim();

  if (!normalized) {
    return null;
  }

  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(normalized);

  let date: Date;

  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);

    date = new Date(year, month - 1, day);

    // Reject invalid dates such as 2026-02-31.
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return null;
    }
  } else {
    date = new Date(normalized);
  }

  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value?: string | null) {
  const date = parseDateValue(value);

  if (!date) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatDateTime(value?: string | null) {
  const date = parseDateValue(value);

  if (!date) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function titleCase(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

function statusVariant(status: RequestStatus) {
  const variants: Record<RequestStatus, "warning" | "info" | "success" | "danger" | "neutral" | "brand"> = {
    pending: "warning",
    approved: "info",
    partially_fulfilled: "brand",
    fulfilled: "success",
    rejected: "danger",
    cancelled: "neutral",
  };
  return variants[status];
}

function urgencyVariant(urgency: RequestUrgency) {
  const variants: Record<RequestUrgency, "neutral" | "warning" | "danger"> = {
    routine: "neutral",
    urgent: "warning",
    emergency: "danger",
  };
  return variants[urgency];
}

function MetricCard({
  label,
  value,
  helper,
  icon,
  tone = "brand",
}: {
  label: string;
  value: number | string;
  helper: string;
  icon: ReactNode;
  tone?: "brand" | "warning" | "success";
}) {
  const tones = {
    brand: "bg-brand-soft text-brand",
    warning: "bg-warning/10 text-warning",
    success: "bg-success/10 text-success",
  };

  return (
    <Card className="relative overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-content-secondary">{label}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-content tabular-nums">
            {value}
          </p>
          <p className="mt-1 text-xs text-content-muted">{helper}</p>
        </div>
        <span className={`flex size-11 items-center justify-center rounded-2xl ${tones[tone]}`}>
          {icon}
        </span>
      </div>
      <div className="pointer-events-none absolute -bottom-7 -right-5 size-24 rounded-full border-[14px] border-current opacity-[0.035]" />
    </Card>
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
  const [expanded, setExpanded] = useState(false);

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
    Math.max(
      0,
      (request.fulfilled_volume_ml / request.requested_volume_ml) * 100,
    ),
  );

  const component =
    COMPONENTS.find((item) => item.value === request.component)?.label ??
    request.component;

  return (
    <Card padding="none" className="overflow-hidden transition-shadow hover:shadow-md">
      <div className="flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <Droplet className="size-6" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold text-content">
                Request #{request.id}
              </h3>
              <Badge variant={statusVariant(request.status)} dot>
                {titleCase(request.status)}
              </Badge>
            </div>
            <p className="mt-1 truncate text-sm font-medium text-content-secondary">
              {request.hospital_name}
            </p>
            {isStaff && (
              <p className="mt-1 text-xs text-content-muted">
                Requested by {request.requested_by_name}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          <Badge variant={urgencyVariant(request.urgency)}>
            {request.urgency === "emergency" ? "● " : ""}
            {titleCase(request.urgency)} priority
          </Badge>
          <span className="text-xs text-content-muted">
            Created {formatDate(request.created_at)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 border-y border-outline bg-surface-muted/40 px-5 py-5 sm:grid-cols-4 sm:px-6">
        <div>
          <p className="text-xs font-medium text-content-muted">Blood group</p>
          <p className="mt-1.5 text-xl font-extrabold text-brand">{request.blood_group}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-content-muted">Component</p>
          <p className="mt-2 text-sm font-semibold text-content">{component}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-content-muted">Requested volume</p>
          <p className="mt-2 text-sm font-bold text-content tabular-nums">
            {request.requested_volume_ml.toLocaleString("en-IN")} ml
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-content-muted">Required by</p>
          <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-content">
            <CalendarDays className="size-4 text-content-muted" />
            {formatDate(request.required_by)}
          </p>
        </div>
      </div>

      <div className="px-5 py-5 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-content">Fulfilment progress</p>
            <p className="mt-0.5 text-xs text-content-muted">
              {request.fulfilled_volume_ml.toLocaleString("en-IN")} ml allocated
            </p>
          </div>
          <p className="text-sm font-bold text-content tabular-nums">{Math.round(progress)}%</p>
        </div>
        <div
          className="mt-3 h-2.5 overflow-hidden rounded-full bg-surface-muted"
          role="progressbar"
          aria-label={`Request ${request.id} fulfilment`}
          aria-valuemin={0}
          aria-valuemax={request.requested_volume_ml}
          aria-valuenow={request.fulfilled_volume_ml}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand to-success transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-xs text-content-muted">
          <span>Allocated</span>
          <span>{request.requested_volume_ml.toLocaleString("en-IN")} ml target</span>
        </div>
      </div>

      {request.reason && (
        <div className="mx-5 mb-4 rounded-xl border border-outline bg-surface-muted/40 p-4 sm:mx-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-content-muted">
            Request notes
          </p>
          <p className="mt-1.5 text-sm leading-6 text-content-secondary">{request.reason}</p>
        </div>
      )}

      {request.rejection_reason && (
        <div className="mx-5 mb-4 rounded-xl border border-danger/20 bg-danger/5 p-4 sm:mx-6">
          <p className="text-xs font-semibold text-danger">Rejection reason</p>
          <p className="mt-1.5 text-sm leading-6 text-content">{request.rejection_reason}</p>
        </div>
      )}

      <div className="border-t border-outline">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-sm font-semibold text-content-secondary transition hover:bg-surface-muted/50 sm:px-6"
        >
          <span className="flex items-center gap-2">
            <Activity className="size-4 text-brand" />
            Request activity & allocated units
          </span>
          <span className="text-xs font-medium text-brand">
            {expanded ? "Hide details" : "View details"}
          </span>
        </button>

        {expanded && (
          <div className="grid gap-6 border-t border-outline bg-surface-muted/30 px-5 py-5 sm:grid-cols-2 sm:px-6">
            <div>
              <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-content-muted">
                <Clock3 className="size-4" /> Activity timeline
              </h4>
              {request.events.length === 0 ? (
                <p className="mt-4 text-sm text-content-muted">No timeline events available.</p>
              ) : (
                <div className="mt-4 space-y-4">
                  {request.events.map((event, index) => (
                    <div key={event.id} className="relative flex gap-3">
                      {index !== request.events.length - 1 && (
                        <span className="absolute left-3 top-7 h-full w-px bg-outline" />
                      )}
                      <span className="relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full bg-surface text-brand ring-1 ring-outline">
                        <Check className="size-3.5" />
                      </span>
                      <div className="min-w-0 pb-1">
                        <p className="text-sm font-semibold text-content">{titleCase(event.action)}</p>
                        {event.note && <p className="mt-1 text-xs leading-5 text-content-secondary">{event.note}</p>}
                        <p className="mt-1 text-xs text-content-muted">
                          {event.actor_name ?? "System"} · {formatDateTime(event.created_at)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-content-muted">
                <Layers3 className="size-4" /> Allocated blood units
              </h4>
              {request.allocations.length === 0 ? (
                <p className="mt-4 text-sm text-content-muted">No units allocated yet.</p>
              ) : (
                <div className="mt-4 space-y-2">
                  {request.allocations.map((allocation) => (
                    <div key={allocation.id} className="rounded-xl border border-outline bg-surface p-3.5">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-bold text-content">Unit #{allocation.blood_unit}</p>
                        <Badge variant="success">{allocation.allocated_volume_ml} ml</Badge>
                      </div>
                      <p className="mt-1 text-xs text-content-secondary">
                        {allocation.blood_group} · {titleCase(allocation.component)}
                      </p>
                      <p className="mt-1 text-xs text-content-muted">
                        Expires {formatDate(allocation.expires_on)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {(canReview || canFulfil || canCancel) && (
        <div className="flex flex-wrap gap-2 border-t border-outline bg-surface-muted/20 px-5 py-4 sm:px-6">
          {canReview && (
            <>
              <Button
                size="sm"
                variant="primary"
                leftIcon={<ShieldCheck className="size-4" />}
                disabled={isWorking}
                onClick={() => onAction("approve", request)}
              >
                Approve request
              </Button>
              <Button
                size="sm"
                variant="danger"
                leftIcon={<XCircle className="size-4" />}
                disabled={isWorking}
                onClick={() => onAction("reject", request)}
              >
                Reject
              </Button>
            </>
          )}
          {canFulfil && (
            <Button
              size="sm"
              variant="primary"
              leftIcon={<PackageCheck className="size-4" />}
              disabled={isWorking}
              onClick={() => onAction("fulfil", request)}
            >
              Fulfil from stock
            </Button>
          )}
          {canCancel && (
            <Button
              size="sm"
              variant="outline"
              leftIcon={<X className="size-4" />}
              disabled={isWorking}
              onClick={() => onAction("cancel", request)}
            >
              Cancel request
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}

export function RequestsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const isStaff = user?.role === "staff" || user?.role === "admin";
  const isRecipient = user?.role === "recipient";

  const [filters, setFilters] = useState<RequestFilters>(INITIAL_FILTERS);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [rejectingRequest, setRejectingRequest] = useState<BloodRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [pageError, setPageError] = useState("");
  const [form, setForm] = useState<CreateRequestPayload>(INITIAL_FORM);

  const requestsQuery = useQuery({
    queryKey: ["blood-requests", filters],
    queryFn: () => bloodRequestsApi.getRequests(filters),
  });

  const hospitalsQuery = useQuery({
    queryKey: ["hospital-directory"],
    queryFn: bloodRequestsApi.getHospitals,
    enabled: isRecipient && showCreateForm,
  });

  async function invalidateRequests() {
    await queryClient.invalidateQueries({ queryKey: ["blood-requests"] });
    await queryClient.invalidateQueries({ queryKey: ["public-blood-stock"] });
    await queryClient.invalidateQueries({ queryKey: ["inventory-stock"] });
    await queryClient.invalidateQueries({ queryKey: ["inventory-units"] });
  }

  const createMutation = useMutation({
    mutationFn: bloodRequestsApi.createRequest,
    onSuccess: async () => {
      setShowCreateForm(false);
      setPageError("");
      setForm({ ...INITIAL_FORM, required_by: getToday() });
      await invalidateRequests();
      showToast({ type: "success", message: "Blood request submitted successfully." });
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, "Unable to create the request.");
      setPageError(message);
      showToast({ type: "error", message });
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
          return bloodRequestsApi.rejectRequest(request.id, reason ?? "");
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
        fulfil: "Stock allocation completed successfully.",
        cancel: "Request cancelled successfully.",
      };
      showToast({ type: "success", message: messages[variables.action] });
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, "The request action could not be completed.");
      setPageError(message);
      showToast({ type: "error", message });
    },
  });

  function updateFilter<K extends keyof RequestFilters>(key: K, value: RequestFilters[K]) {
    setFilters((current) => ({ ...current, [key]: value, page: 1 }));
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

    const messages = {
      approve: `Approve request #${request.id}?`,
      fulfil: `Allocate available stock to request #${request.id}?`,
      cancel: `Cancel request #${request.id}?`,
    };

    if (!window.confirm(messages[action])) return;
    workflowMutation.mutate({ action, request });
  }

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPageError("");

    if (!form.hospital) {
      setPageError("Please select a hospital or blood bank.");
      return;
    }
    if (form.requested_volume_ml <= 0) {
      setPageError("Requested volume must be greater than zero.");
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
  const pendingCount = requests.filter((item) => item.status === "pending").length;
  const fulfilledCount = requests.filter((item) => item.status === "fulfilled").length;
  const emergencyCount = requests.filter((item) => item.urgency === "emergency").length;

  return (
    <div className="requests-page space-y-7">
      <PageHeader
        eyebrow="LIFELINK OPERATIONS"
        title="Blood requests"
        description={
          isStaff
            ? "Review incoming requests, make decisions and coordinate blood stock allocation."
            : "Create a blood request and track every update until it is fulfilled."
        }
        action={
          isRecipient ? (
            <Button
              size="lg"
              leftIcon={<FilePlus2 className="size-4" />}
              onClick={() => {
                setPageError("");
                setShowCreateForm(true);
              }}
            >
              New request
            </Button>
          ) : undefined
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total requests"
          value={requestsQuery.data?.count ?? "—"}
          helper="Records returned by the API"
          icon={<Layers3 className="size-5" />}
        />
        <MetricCard
          label="Pending review"
          value={requestsQuery.isPending ? "—" : pendingCount}
          helper="On this page"
          tone="warning"
          icon={<Clock3 className="size-5" />}
        />
        <MetricCard
          label="Emergency priority"
          value={requestsQuery.isPending ? "—" : emergencyCount}
          helper="On this page"
          tone="warning"
          icon={<Activity className="size-5" />}
        />
        <MetricCard
          label="Successfully fulfilled"
          value={requestsQuery.isPending ? "—" : fulfilledCount}
          helper="On this page"
          tone="success"
          icon={<CheckCircle2 className="size-5" />}
        />
      </div>

      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <ListFilter className="size-4 text-brand" />
              <h2 className="font-bold text-content">Find requests</h2>
            </div>
            <p className="mt-1 text-xs text-content-muted">
              Narrow the list by status, blood group or urgency.
            </p>
          </div>
          {(filters.status || filters.blood_group || filters.urgency) && (
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<RotateCcw className="size-3.5" />}
              onClick={() => setFilters(INITIAL_FILTERS)}
            >
              Clear filters
            </Button>
          )}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <FormField label="Request status">
            <Select
              value={filters.status}
              onChange={(event) => updateFilter("status", event.target.value)}
              options={STATUS_OPTIONS.map((item) => ({ label: item.label, value: item.value }))}
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Blood group">
            <Select
              value={filters.blood_group}
              onChange={(event) => updateFilter("blood_group", event.target.value)}
            >
              <option value="">All blood groups</option>
              {BLOOD_GROUPS.map((group) => <option key={group} value={group}>{group}</option>)}
            </Select>
          </FormField>
          <FormField label="Urgency level">
            <Select
              value={filters.urgency}
              onChange={(event) => updateFilter("urgency", event.target.value)}
            >
              <option value="">All priorities</option>
              {URGENCY_OPTIONS.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </Select>
          </FormField>
        </div>
      </Card>

      {pageError && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 size-5 shrink-0" />
          <p className="flex-1">{pageError}</p>
          <button type="button" aria-label="Dismiss error" onClick={() => setPageError("")}>
            <X className="size-4" />
          </button>
        </div>
      )}

      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand">
              {isStaff ? "Staff workspace" : "Personal workspace"}
            </p>
            <h2 className="mt-1 text-xl font-bold text-content">
              {isStaff ? "Incoming requests" : "Your request history"}
            </h2>
          </div>
          <p className="text-xs text-content-muted">
            {requestsQuery.isFetching ? "Syncing latest records…" : `${requestsQuery.data?.count ?? 0} records found`}
          </p>
        </div>

        {requestsQuery.isPending ? (
          <LoadingState message="Loading blood request records…" />
        ) : requestsQuery.isError ? (
          <ErrorState
            title="Requests couldn't be loaded"
            message="The request service did not respond. Please try again."
            onRetry={() => void requestsQuery.refetch()}
          />
        ) : requests.length === 0 ? (
          <EmptyState
            icon={<Droplet className="size-7" />}
            title="No matching requests"
            description={
              isRecipient
                ? "Your request history will appear here. Create a request when you need blood support."
                : "There are no requests matching the selected filters."
            }
            action={
              isRecipient ? (
                <Button onClick={() => setShowCreateForm(true)} leftIcon={<FilePlus2 className="size-4" />}>
                  Create a request
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="space-y-4">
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
            </div>

            <Card padding="sm" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-content-muted">
                Showing page <strong className="text-content">{filters.page}</strong> · {requestsQuery.data?.count ?? 0} total records
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<ChevronLeft className="size-4" />}
                  disabled={!requestsQuery.data?.previous || requestsQuery.isFetching}
                  onClick={() => updateFilter("page", Math.max(1, filters.page - 1))}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  rightIcon={<ChevronRight className="size-4" />}
                  disabled={!requestsQuery.data?.next || requestsQuery.isFetching}
                  onClick={() => updateFilter("page", filters.page + 1)}
                >
                  Next
                </Button>
              </div>
            </Card>
          </>
        )}
      </section>

      {showCreateForm && isRecipient && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center overflow-y-auto bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-request-title"
            className="my-auto max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-surface p-5 shadow-2xl sm:rounded-3xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge variant="brand">NEW BLOOD REQUEST</Badge>
                <h2 id="create-request-title" className="mt-3 text-2xl font-bold text-content">
                  Request blood support
                </h2>
                <p className="mt-1 text-sm text-content-secondary">
                  Share the details below so the blood bank can review your request.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close form"
                onClick={() => setShowCreateForm(false)}
                className="rounded-xl p-2 text-content-muted transition hover:bg-surface-muted"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-6 space-y-5">
              <FormField label="Hospital / blood bank" required>
                <Select
                  value={form.hospital ? String(form.hospital) : ""}
                  onChange={(event) => setForm((current) => ({ ...current, hospital: Number(event.target.value) }))}
                  disabled={hospitalsQuery.isPending || hospitalsQuery.isError}
                >
                  <option value="">
                    {hospitalsQuery.isPending ? "Loading hospitals…" : "Choose a facility"}
                  </option>
                  {(hospitalsQuery.data?.results ?? []).map((hospital) => (
                    <option key={hospital.id} value={hospital.id}>
                      {hospital.name} — {hospital.city}
                    </option>
                  ))}
                </Select>
                {hospitalsQuery.isError && (
                  <p className="mt-1 text-xs text-danger">Hospital directory could not be loaded. Close and reopen this form to retry.</p>
                )}
                {hospitalsQuery.data?.results.length === 0 && (
                  <p className="mt-1 text-xs text-warning">No active hospitals are currently available.</p>
                )}
              </FormField>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Blood group" required>
                  <Select
                    value={form.blood_group}
                    onChange={(event) => setForm((current) => ({ ...current, blood_group: event.target.value as CreateRequestPayload["blood_group"] }))}
                  >
                    {BLOOD_GROUPS.map((group) => <option key={group} value={group}>{group}</option>)}
                  </Select>
                </FormField>
                <FormField label="Blood component" required>
                  <Select
                    value={form.component}
                    onChange={(event) => setForm((current) => ({ ...current, component: event.target.value as BloodComponent }))}
                  >
                    {COMPONENTS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                  </Select>
                </FormField>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Required volume (ml)" required>
                  <Input
                    type="number"
                    min={1}
                    step={1}
                    value={form.requested_volume_ml}
                    onChange={(event) => setForm((current) => ({ ...current, requested_volume_ml: Number(event.target.value) }))}
                  />
                </FormField>
                <FormField label="Required by" required>
                  <Input
                    type="date"
                    min={getToday()}
                    value={form.required_by}
                    onChange={(event) => setForm((current) => ({ ...current, required_by: event.target.value }))}
                  />
                </FormField>
              </div>

              <FormField label="Urgency level" required>
                <Select
                  value={form.urgency}
                  onChange={(event) => setForm((current) => ({ ...current, urgency: event.target.value as RequestUrgency }))}
                >
                  {URGENCY_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </Select>
                <p className="mt-1 text-xs text-content-muted">
                  Choose emergency only when the need is immediate and critical.
                </p>
              </FormField>

              <FormField label="Reason / additional information">
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={form.reason}
                  onChange={(event) => setForm((current) => ({ ...current, reason: event.target.value }))}
                  placeholder="Add relevant details that may help the blood bank review your request…"
                  className="w-full resize-y rounded-xl border border-[var(--control-border)] bg-[var(--control-bg)] px-3 py-3 text-sm text-content outline-none transition placeholder:text-content-muted focus:border-[var(--control-focus)] focus:ring-4 focus:ring-brand/10"
                />
                <p className="mt-1 text-right text-xs text-content-muted">{form.reason.length}/1000</p>
              </FormField>

              {pageError && (
                <p role="alert" className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
                  {pageError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-outline pt-5 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" onClick={() => setShowCreateForm(false)}>
                  Keep editing later
                </Button>
                <Button
                  type="submit"
                  loading={createMutation.isPending}
                  disabled={hospitalsQuery.isPending || (hospitalsQuery.data?.results.length ?? 0) === 0}
                  leftIcon={<FilePlus2 className="size-4" />}
                >
                  Submit request
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}

      {rejectingRequest && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-request-title"
            className="w-full max-w-md rounded-3xl border border-outline bg-surface p-6 shadow-2xl"
          >
            <div className="flex size-12 items-center justify-center rounded-2xl bg-danger/10 text-danger">
              <XCircle className="size-6" />
            </div>
            <h2 id="reject-request-title" className="mt-4 text-xl font-bold text-content">
              Reject request #{rejectingRequest.id}?
            </h2>
            <p className="mt-1 text-sm leading-6 text-content-secondary">
              Provide a clear reason. It will be saved with the request record.
            </p>

            <form onSubmit={handleReject} className="mt-5 space-y-4">
              <FormField label="Reason for rejection" required>
                <textarea
                  required
                  autoFocus
                  rows={4}
                  maxLength={1000}
                  value={rejectionReason}
                  onChange={(event) => setRejectionReason(event.target.value)}
                  placeholder="Explain why this request cannot be approved…"
                  className="w-full resize-y rounded-xl border border-[var(--control-border)] bg-[var(--control-bg)] px-3 py-3 text-sm text-content outline-none focus:border-[var(--control-focus)] focus:ring-4 focus:ring-brand/10"
                />
              </FormField>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setRejectingRequest(null)}>
                  Go back
                </Button>
                <Button type="submit" variant="danger" loading={workflowMutation.isPending} disabled={!rejectionReason.trim()}>
                  Confirm rejection
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
