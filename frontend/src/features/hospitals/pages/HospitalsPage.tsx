
import "./HospitalsPage.css";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Building2, CheckCircle2, ChevronRight, Clock3, Mail,
  MapPin, Pencil, Phone, Plus, Search, ShieldCheck,
  SlidersHorizontal, X,
} from "lucide-react";

import { hospitalsApi } from "../api/hospitalsApi";
import { getApiErrorMessage } from "../../auth/utils/authErrors";
import { useToast } from "../../../providers/ToastProvider";
import type { Hospital, HospitalPayload } from "../types/hospitals";

import { PageHeader } from "../../../components/common/PageHeader";
import { LoadingState } from "../../../components/common/LoadingState";
import { EmptyState } from "../../../components/common/EmptyState";
import { ErrorState } from "../../../components/common/ErrorState";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import { Input } from "../../../components/ui/Input";
import { FormField } from "../../../components/ui/FormField";

const EMPTY_FORM: HospitalPayload = {
  name: "",
  address: "",
  city: "",
  pincode: "",
  contact_person: "",
  phone: "",
  email: "",
  is_active: true,
};

function FacilityMetric({
  label,
  value,
  caption,
  icon,
  tone,
}: {
  label: string;
  value: number | string;
  caption: string;
  icon: ReactNode;
  tone: "brand" | "success" | "neutral";
}) {
  const toneStyles = {
    brand: "bg-brand-soft text-brand",
    success: "bg-success/10 text-success",
    neutral: "bg-surface-muted text-content-secondary",
  };

  return (
    <Card className="relative overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-content-secondary">{label}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-content tabular-nums">
            {value}
          </p>
          <p className="mt-1 text-xs text-content-muted">{caption}</p>
        </div>
        <span className={`flex size-11 items-center justify-center rounded-2xl ${toneStyles[tone]}`}>
          {icon}
        </span>
      </div>
      <div className="pointer-events-none absolute -bottom-8 -right-5 size-24 rounded-full border-[14px] border-current opacity-[0.035]" />
    </Card>
  );
}

function HospitalCard({
  hospital,
  onEdit,
  onToggle,
  isUpdating,
}: {
  hospital: Hospital;
  onEdit: (hospital: Hospital) => void;
  onToggle: (hospital: Hospital) => void;
  isUpdating: boolean;
}) {
  return (
    <Card padding="none" className="group overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="h-1.5 bg-gradient-to-r from-brand via-brand/70 to-transparent" />

      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand transition-transform group-hover:scale-105">
              <Building2 className="size-6" />
            </div>
            <div className="min-w-0">
              <h3 className="line-clamp-2 font-bold leading-6 text-content">
                {hospital.name}
              </h3>
              <p className="mt-1 text-xs text-content-muted">
                Facility ID · LL-{String(hospital.id).padStart(4, "0")}
              </p>
            </div>
          </div>

          <Badge variant={hospital.is_active ? "success" : "neutral"} dot>
            {hospital.is_active ? "Active" : "Inactive"}
          </Badge>
        </div>

        <div className="mt-5 space-y-3 border-t border-outline pt-4">
          <div className="flex items-start gap-2.5 text-sm text-content-secondary">
            <MapPin className="mt-0.5 size-4 shrink-0 text-content-muted" />
            <div className="min-w-0">
              <p className="leading-5">{hospital.address}</p>
              <p className="mt-0.5 text-xs text-content-muted">
                {hospital.city} · {hospital.pincode}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-sm text-content-secondary">
            <Phone className="size-4 shrink-0 text-content-muted" />
            <a href={`tel:${hospital.phone}`} className="truncate transition hover:text-brand">
              {hospital.phone}
            </a>
          </div>

          {hospital.email && (
            <div className="flex items-center gap-2.5 text-sm text-content-secondary">
              <Mail className="size-4 shrink-0 text-content-muted" />
              <a href={`mailto:${hospital.email}`} className="truncate transition hover:text-brand">
                {hospital.email}
              </a>
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-outline pt-4">
          <Button
            size="sm"
            variant="outline"
            leftIcon={<Pencil className="size-3.5" />}
            onClick={() => onEdit(hospital)}
          >
            Edit details
          </Button>
          <Button
            size="sm"
            variant={hospital.is_active ? "ghost" : "secondary"}
            disabled={isUpdating}
            onClick={() => onToggle(hospital)}
          >
            {hospital.is_active ? "Deactivate" : "Activate"}
            <ChevronRight className="size-3.5" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

export function HospitalsPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [form, setForm] = useState<HospitalPayload>(EMPTY_FORM);
  const [editingHospital, setEditingHospital] = useState<Hospital | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "active" | "inactive">("all");
  const [pageError, setPageError] = useState("");

  const hospitalsQuery = useQuery({
    queryKey: ["hospitals"],
    queryFn: hospitalsApi.getHospitals,
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      if (editingHospital) {
        return hospitalsApi.updateHospital(editingHospital.id, form);
      }
      return hospitalsApi.createHospital(form);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["hospitals"] });
      await queryClient.invalidateQueries({ queryKey: ["hospital-directory"] });

      const wasEditing = Boolean(editingHospital);
      setShowForm(false);
      setEditingHospital(null);
      setForm(EMPTY_FORM);
      setPageError("");

      showToast({
        type: "success",
        message: wasEditing
          ? "Hospital details updated successfully."
          : "New hospital added to the directory.",
      });
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, "Unable to save hospital details.");
      setPageError(message);
      showToast({ type: "error", message });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (hospital: Hospital) =>
      hospitalsApi.updateHospital(hospital.id, {
        is_active: !hospital.is_active,
      }),
    onSuccess: async (_data, hospital) => {
      await queryClient.invalidateQueries({ queryKey: ["hospitals"] });
      await queryClient.invalidateQueries({ queryKey: ["hospital-directory"] });
      showToast({
        type: "success",
        message: hospital.is_active
          ? "Facility deactivated successfully."
          : "Facility is now active in the directory.",
      });
    },
    onError: (error) => {
      showToast({
        type: "error",
        message: getApiErrorMessage(error, "Unable to update facility status."),
      });
    },
  });

  const allHospitals = useMemo(
    () => hospitalsQuery.data?.results ?? [],
    [hospitalsQuery.data?.results],
  );

  const hospitals = useMemo(() => {
    const term = search.trim().toLowerCase();

    return allHospitals.filter((hospital) => {
      const matchesSearch = [
        hospital.name,
        hospital.city,
        hospital.pincode,
        hospital.phone,
        hospital.address,
      ].some((value) => value.toLowerCase().includes(term));

      const matchesStatus =
        activeFilter === "all" ||
        (activeFilter === "active" && hospital.is_active) ||
        (activeFilter === "inactive" && !hospital.is_active);

      return matchesSearch && matchesStatus;
    });
  }, [allHospitals, search, activeFilter]);

  const activeCount = allHospitals.filter((item) => item.is_active).length;
  const inactiveCount = allHospitals.length - activeCount;

  function openCreateForm() {
    setEditingHospital(null);
    setForm(EMPTY_FORM);
    setPageError("");
    setShowForm(true);
  }

  function openEditForm(hospital: Hospital) {
    setEditingHospital(hospital);
    setForm({
      name: hospital.name,
      address: hospital.address,
      city: hospital.city,
      pincode: hospital.pincode,
      contact_person: hospital.contact_person,
      phone: hospital.phone,
      email: hospital.email,
      is_active: hospital.is_active,
    });
    setPageError("");
    setShowForm(true);
  }

  function updateField<K extends keyof HospitalPayload>(
    field: K,
    value: HospitalPayload[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPageError("");

    if (
      !form.name.trim() ||
      !form.address.trim() ||
      !form.city.trim() ||
      !form.pincode.trim() ||
      !form.phone.trim()
    ) {
      setPageError("Please complete all required fields.");
      return;
    }

    saveMutation.mutate();
  }

  function handleToggle(hospital: Hospital) {
    const action = hospital.is_active ? "deactivate" : "activate";
    if (!window.confirm(`Are you sure you want to ${action} ${hospital.name}?`)) return;
    toggleMutation.mutate(hospital);
  }

  return (
    <div className="hospitals-page space-y-7">
      <PageHeader
        eyebrow="NETWORK MANAGEMENT"
        title="Hospitals & blood banks"
        description="Manage LifeLink partner facilities, maintain contact information and control directory availability."
        action={
          <Button
            size="lg"
            leftIcon={<Plus className="size-4" />}
            onClick={openCreateForm}
          >
            Add facility
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <FacilityMetric
          label="Total facilities"
          value={hospitalsQuery.data?.count ?? "—"}
          caption="Registered in LifeLink"
          icon={<Building2 className="size-5" />}
          tone="brand"
        />
        <FacilityMetric
          label="Active facilities"
          value={hospitalsQuery.isPending ? "—" : activeCount}
          caption="On the current API page"
          icon={<CheckCircle2 className="size-5" />}
          tone="success"
        />
        <FacilityMetric
          label="Inactive facilities"
          value={hospitalsQuery.isPending ? "—" : inactiveCount}
          caption="On the current API page"
          icon={<Clock3 className="size-5" />}
          tone="neutral"
        />
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="border-b border-outline p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex size-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <Building2 className="size-4" />
                </span>
                <div>
                  <h2 className="font-bold text-content">Facility directory</h2>
                  <p className="text-xs text-content-muted">
                    {hospitals.length} matching facilities
                  </p>
                </div>
              </div>
            </div>

            <div className="w-full lg:max-w-sm">
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, city, pincode or phone…"
                leftIcon={<Search className="size-4" />}
                rightElement={
                  search ? (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setSearch("")}
                      className="rounded-md p-1 text-content-muted hover:bg-surface-muted"
                    >
                      <X className="size-3.5" />
                    </button>
                  ) : undefined
                }
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 flex items-center gap-1.5 text-xs font-semibold text-content-muted">
              <SlidersHorizontal className="size-3.5" />
              SHOW
            </span>
            {([
              ["all", "All facilities"],
              ["active", "Active"],
              ["inactive", "Inactive"],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setActiveFilter(value)}
                aria-pressed={activeFilter === value}
                className={[
                  "rounded-full border px-3.5 py-2 text-xs font-semibold transition",
                  activeFilter === value
                    ? "border-brand bg-brand text-white shadow-sm"
                    : "border-outline bg-surface text-content-secondary hover:border-brand/40 hover:text-brand",
                ].join(" ")}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {hospitalsQuery.isPending ? (
            <LoadingState message="Loading partner facilities…" />
          ) : hospitalsQuery.isError ? (
            <ErrorState
              title="Directory unavailable"
              message="We couldn't retrieve the hospital directory. Check your connection and try again."
              onRetry={() => void hospitalsQuery.refetch()}
            />
          ) : hospitals.length === 0 ? (
            <EmptyState
              icon={<Building2 className="size-7" />}
              title={search || activeFilter !== "all" ? "No facilities match" : "No facilities added yet"}
              description={
                search || activeFilter !== "all"
                  ? "Try another search term or change the status filter."
                  : "Add your first hospital or blood bank to start building the LifeLink network."
              }
              action={
                search || activeFilter !== "all" ? (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearch("");
                      setActiveFilter("all");
                    }}
                  >
                    Clear filters
                  </Button>
                ) : (
                  <Button leftIcon={<Plus className="size-4" />} onClick={openCreateForm}>
                    Add first facility
                  </Button>
                )
              }
            />
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {hospitals.map((hospital) => (
                <HospitalCard
                  key={hospital.id}
                  hospital={hospital}
                  onEdit={openEditForm}
                  onToggle={handleToggle}
                  isUpdating={toggleMutation.isPending}
                />
              ))}
            </div>
          )}
        </div>

        {!hospitalsQuery.isPending && !hospitalsQuery.isError && hospitalsQuery.data && (
          <div className="flex flex-col gap-2 border-t border-outline bg-surface-muted/30 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-xs text-content-muted">
              Directory records · {hospitalsQuery.data.count} total
            </p>
            <p className="text-xs text-content-muted">
              Showing {hospitals.length} facilities from the current API page
            </p>
          </div>
        )}
      </Card>

      {showForm && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-end justify-center overflow-y-auto bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowForm(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="hospital-form-title"
            className="my-auto max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-outline bg-surface p-5 shadow-2xl sm:rounded-3xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge variant="brand">
                  {editingHospital ? "FACILITY SETTINGS" : "NETWORK EXPANSION"}
                </Badge>
                <h2 id="hospital-form-title" className="mt-3 text-2xl font-bold text-content">
                  {editingHospital ? "Update facility" : "Add a new facility"}
                </h2>
                <p className="mt-1 text-sm text-content-secondary">
                  {editingHospital
                    ? "Keep the facility profile and contact details up to date."
                    : "Register a hospital or blood bank in the LifeLink directory."}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close form"
                onClick={() => setShowForm(false)}
                className="rounded-xl p-2 text-content-muted transition hover:bg-surface-muted"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Facility name" required className="sm:col-span-2">
                  <Input
                    required
                    maxLength={200}
                    value={form.name}
                    onChange={(event) => updateField("name", event.target.value)}
                    placeholder="e.g. City General Hospital"
                    leftIcon={<Building2 className="size-4" />}
                  />
                </FormField>

                <FormField label="Full address" required className="sm:col-span-2">
                  <textarea
                    required
                    rows={2}
                    value={form.address}
                    onChange={(event) => updateField("address", event.target.value)}
                    placeholder="Street, area and landmark"
                    className="w-full resize-y rounded-xl border border-[var(--control-border)] bg-[var(--control-bg)] px-3 py-3 text-sm text-content outline-none transition placeholder:text-content-muted focus:border-[var(--control-focus)] focus:ring-4 focus:ring-brand/10"
                  />
                </FormField>

                <FormField label="City" required>
                  <Input
                    required
                    maxLength={100}
                    value={form.city}
                    onChange={(event) => updateField("city", event.target.value)}
                    placeholder="City"
                    leftIcon={<MapPin className="size-4" />}
                  />
                </FormField>

                <FormField label="Pincode" required>
                  <Input
                    required
                    maxLength={12}
                    value={form.pincode}
                    onChange={(event) => updateField("pincode", event.target.value)}
                    placeholder="Postal code"
                  />
                </FormField>

                <FormField label="Contact person">
                  <Input
                    maxLength={150}
                    value={form.contact_person}
                    onChange={(event) => updateField("contact_person", event.target.value)}
                    placeholder="Facility coordinator"
                  />
                </FormField>

                <FormField label="Contact phone" required>
                  <Input
                    required
                    maxLength={20}
                    value={form.phone}
                    onChange={(event) => updateField("phone", event.target.value)}
                    placeholder="Phone number"
                    leftIcon={<Phone className="size-4" />}
                  />
                </FormField>

                <FormField label="Email address" className="sm:col-span-2">
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(event) => updateField("email", event.target.value)}
                    placeholder="facility@example.com"
                    leftIcon={<Mail className="size-4" />}
                  />
                </FormField>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-outline bg-surface-muted/40 p-4">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(event) => updateField("is_active", event.target.checked)}
                  className="mt-0.5 size-4 accent-[var(--brand)]"
                />
                <span>
                  <span className="flex items-center gap-2 text-sm font-semibold text-content">
                    <ShieldCheck className="size-4 text-success" />
                    Show in recipient directory
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-content-muted">
                    Active facilities are available for recipients when creating a blood request.
                  </span>
                </span>
              </label>

              {pageError && (
                <p role="alert" className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
                  {pageError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-outline pt-5 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={saveMutation.isPending}
                  leftIcon={editingHospital ? <CheckCircle2 className="size-4" /> : <Plus className="size-4" />}
                >
                  {editingHospital ? "Save changes" : "Add facility"}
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
