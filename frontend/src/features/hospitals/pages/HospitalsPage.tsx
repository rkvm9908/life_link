
import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, MapPin, Pencil, Plus, Search, X } from "lucide-react";

import { hospitalsApi } from "../api/hospitalsApi";
import { getApiErrorMessage } from "../../auth/utils/authErrors";
import { useToast } from "../../../providers/ToastProvider";
import type { Hospital, HospitalPayload } from "../types/hospitals";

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

export function HospitalsPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [form, setForm] = useState<HospitalPayload>(EMPTY_FORM);
  const [editingHospital, setEditingHospital] = useState<Hospital | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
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

      setShowForm(false);
      setEditingHospital(null);
      setForm(EMPTY_FORM);
      setPageError("");

      showToast({
        type: "success",
        message: editingHospital
          ? "Hospital updated successfully."
          : "Hospital added successfully.",
      });
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, "Unable to save hospital.");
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
          ? "Hospital deactivated."
          : "Hospital activated.",
      });
    },
    onError: (error) => {
      showToast({
        type: "error",
        message: getApiErrorMessage(error, "Unable to update hospital status."),
      });
    },
  });

  const hospitals = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (hospitalsQuery.data?.results ?? []).filter((hospital) =>
      [
        hospital.name,
        hospital.city,
        hospital.pincode,
        hospital.phone,
      ].some((value) => value.toLowerCase().includes(term)),
    );
  }, [hospitalsQuery.data, search]);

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

    if (!form.name.trim() || !form.address.trim() ||
        !form.city.trim() || !form.pincode.trim() || !form.phone.trim()) {
      setPageError("Please complete all required fields.");
      return;
    }

    saveMutation.mutate();
  }

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-red-700">DIRECTORY MANAGEMENT</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Hospitals & blood banks
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Add facilities, update contact information and manage directory availability.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-700 px-5 py-3 text-sm font-semibold text-white hover:bg-red-800"
        >
          <Plus className="size-4" />
          Add hospital
        </button>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total facilities</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">
            {hospitalsQuery.data?.count ?? "—"}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Active facilities</p>
          <p className="mt-2 text-3xl font-bold text-emerald-700">
            {hospitalsQuery.data?.results.filter((item) => item.is_active).length ?? "—"}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Inactive facilities</p>
          <p className="mt-2 text-3xl font-bold text-slate-500">
            {hospitalsQuery.data?.results.filter((item) => !item.is_active).length ?? "—"}
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-bold text-slate-900">Hospital directory</h2>
          <label className="relative block sm:w-72">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, city, pincode..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-red-400"
            />
          </label>
        </div>

        {hospitalsQuery.isLoading ? (
          <p className="p-8 text-center text-sm text-slate-500">Loading hospitals...</p>
        ) : hospitalsQuery.isError ? (
          <div className="p-8 text-center">
            <p className="text-sm text-red-600">Unable to load hospitals.</p>
            <button
              type="button"
              onClick={() => hospitalsQuery.refetch()}
              className="mt-3 text-sm font-semibold text-red-700"
            >
              Retry
            </button>
          </div>
        ) : hospitals.length === 0 ? (
          <div className="p-10 text-center">
            <Building2 className="mx-auto size-8 text-slate-300" />
            <p className="mt-3 font-semibold text-slate-700">No hospitals found</p>
            <p className="mt-1 text-sm text-slate-500">
              Add a hospital or try another search.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {hospitals.map((hospital) => (
              <article
                key={hospital.id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700">
                    <Building2 className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-900">{hospital.name}</h3>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        hospital.is_active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}>
                        {hospital.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                      <MapPin className="size-3.5" />
                      {hospital.city} · {hospital.pincode}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {hospital.phone}{hospital.email ? ` · ${hospital.email}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openEditForm(hospital)}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Pencil className="size-4" />
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={toggleMutation.isPending}
                    onClick={() => {
                      const action = hospital.is_active ? "deactivate" : "activate";
                      if (window.confirm(`${action} ${hospital.name}?`)) {
                        toggleMutation.mutate(hospital);
                      }
                    }}
                    className={`rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-50 ${
                      hospital.is_active
                        ? "border border-red-200 text-red-700 hover:bg-red-50"
                        : "bg-emerald-700 text-white hover:bg-emerald-800"
                    }`}
                  >
                    {hospital.is_active ? "Deactivate" : "Activate"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {showForm && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="hospital-form-title"
            className="my-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="hospital-form-title" className="text-xl font-bold text-slate-950">
                  {editingHospital ? "Edit hospital" : "Add a hospital"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the facility details for the LifeLink directory.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close form"
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-semibold">Hospital name *</span>
                  <input required maxLength={200} value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-red-400" />
                </label>

                <label className="sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-semibold">Address *</span>
                  <textarea required rows={2} value={form.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-red-400" />
                </label>

                <label>
                  <span className="mb-1.5 block text-sm font-semibold">City *</span>
                  <input required maxLength={100} value={form.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-red-400" />
                </label>

                <label>
                  <span className="mb-1.5 block text-sm font-semibold">Pincode *</span>
                  <input required maxLength={12} value={form.pincode}
                    onChange={(e) => updateField("pincode", e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-red-400" />
                </label>

                <label>
                  <span className="mb-1.5 block text-sm font-semibold">Contact person</span>
                  <input maxLength={150} value={form.contact_person}
                    onChange={(e) => updateField("contact_person", e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-red-400" />
                </label>

                <label>
                  <span className="mb-1.5 block text-sm font-semibold">Phone *</span>
                  <input required maxLength={20} value={form.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-red-400" />
                </label>

                <label className="sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-semibold">Email</span>
                  <input type="email" value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-red-400" />
                </label>

                <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2">
                  <input type="checkbox" checked={form.is_active}
                    onChange={(e) => updateField("is_active", e.target.checked)}
                    className="size-4 accent-red-700" />
                  Available in recipient hospital directory
                </label>
              </div>

              {pageError && (
                <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {pageError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700">
                  Cancel
                </button>
                <button type="submit" disabled={saveMutation.isPending}
                  className="rounded-xl bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50">
                  {saveMutation.isPending ? "Saving..." : editingHospital ? "Save changes" : "Add hospital"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
