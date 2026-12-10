
import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import { donorsApi } from "../api/donorsApi";
import { getApiErrorMessage } from "../auth/authErrors";
import { useToast } from "../providers/ToastProvider";
import type { DonorProfilePayload } from "../types/donors";
import type { BloodGroup } from "../types/inventory";

const BLOOD_GROUPS: BloodGroup[] = [
  "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-",
];

const EMPTY_FORM: DonorProfilePayload = {
  blood_group: "O+",
  date_of_birth: "",
  weight_kg: "",
  city: "",
  pincode: "",
  is_available: true,
};

export function DonorProfilePage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [form, setForm] = useState<DonorProfilePayload>(EMPTY_FORM);
  const [pageError, setPageError] = useState("");

  const profileQuery = useQuery({
    queryKey: ["my-donor-profile"],
    queryFn: donorsApi.getMyProfile,
    retry: (failureCount, error) => {
      if (isAxiosError(error) && error.response?.status === 404) {
        return false;
      }
      return failureCount < 2;
    },
  });

  useEffect(() => {
    if (profileQuery.data) {
      const profile = profileQuery.data;
      setForm({
        blood_group: profile.blood_group,
        date_of_birth: profile.date_of_birth,
        weight_kg: profile.weight_kg,
        city: profile.city,
        pincode: profile.pincode,
        is_available: profile.is_available,
      });
    }
  }, [profileQuery.data]);

  const saveMutation = useMutation({
    mutationFn: donorsApi.saveMyProfile,
    onSuccess: (profile) => {
      queryClient.setQueryData(["my-donor-profile"], profile);
      queryClient.invalidateQueries({ queryKey: ["donors"] });
      setPageError("");
      showToast({
        type: "success",
        message: "Donor profile saved successfully.",
      });
    },
    onError: (error) => {
      setPageError(
        getApiErrorMessage(error, "Unable to save your profile."),
      );
      showToast({
        type: "error",
        message: "Could not save donor profile.",
      });
    },
  });

  function updateField<K extends keyof DonorProfilePayload>(
    field: K,
    value: DonorProfilePayload[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPageError("");

    if (!/^\d{6}$/.test(form.pincode)) {
      setPageError("Pincode must contain exactly 6 digits.");
      return;
    }

    if (Number(form.weight_kg) <= 0) {
      setPageError("Enter a valid weight.");
      return;
    }

    saveMutation.mutate(form);
  }

  if (profileQuery.isLoading) {
    return <p className="p-6 text-slate-500">Loading donor profile...</p>;
  }

  if (
    profileQuery.isError &&
    !(isAxiosError(profileQuery.error) &&
      profileQuery.error.response?.status === 404)
  ) {
    return (
      <div className="p-6" role="alert">
        <p className="text-red-600">
          {getApiErrorMessage(profileQuery.error, "Unable to load profile.")}
        </p>
        <button
          type="button"
          onClick={() => profileQuery.refetch()}
          className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const isExistingProfile = Boolean(profileQuery.data);

  return (
    <main className="mx-auto w-full max-w-3xl p-4 sm:p-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {isExistingProfile ? "My Donor Profile" : "Complete Your Donor Profile"}
        </h1>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Keep your donor information updated so blood banks can identify
          eligible donors.
        </p>

        {pageError && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700"
          >
            {pageError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="blood_group" className="mb-2 block text-sm font-medium">
              Blood group
            </label>
            <select
              id="blood_group"
              required
              value={form.blood_group}
              onChange={(event) =>
                updateField("blood_group", event.target.value as BloodGroup)
              }
              className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-600 dark:text-white"
            >
              {BLOOD_GROUPS.map((group) => (
                <option key={group} value={group}>{group}</option>
              ))}
            </select>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="date_of_birth" className="mb-2 block text-sm font-medium">
                Date of birth
              </label>
              <input
                id="date_of_birth"
                type="date"
                required
                max={new Date().toISOString().slice(0, 10)}
                value={form.date_of_birth}
                onChange={(event) => updateField("date_of_birth", event.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-600 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="weight_kg" className="mb-2 block text-sm font-medium">
                Weight (kg)
              </label>
              <input
                id="weight_kg"
                type="number"
                min="1"
                max="500"
                step="0.1"
                required
                value={form.weight_kg}
                onChange={(event) => updateField("weight_kg", event.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-600 dark:text-white"
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="city" className="mb-2 block text-sm font-medium">
                City
              </label>
              <input
                id="city"
                type="text"
                maxLength={100}
                required
                value={form.city}
                onChange={(event) => updateField("city", event.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-600 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="pincode" className="mb-2 block text-sm font-medium">
                Pincode
              </label>
              <input
                id="pincode"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={form.pincode}
                onChange={(event) =>
                  updateField("pincode", event.target.value.replace(/\D/g, "").slice(0, 6))
                }
                className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-600 dark:text-white"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={form.is_available}
              onChange={(event) => updateField("is_available", event.target.checked)}
              className="size-4 accent-red-600"
            />
            I am currently available to donate blood.
          </label>

          <p className="text-xs text-slate-500">
            Eligibility is calculated by the server using age, weight and
            donation history. Your last donation date cannot be edited here.
          </p>

          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="w-full rounded-lg bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-500 disabled:opacity-60"
          >
            {saveMutation.isPending ? "Saving..." : "Save donor profile"}
          </button>
        </form>
      </section>
    </main>
  );
}
