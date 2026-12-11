import "./DonorProfilePage.css";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import {
  Activity,
  CalendarDays,
  CheckCircle2,
  Droplet,
  MapPin,
  Scale,
  ShieldCheck,
} from "lucide-react";

import { donorsApi } from "../api/donorsApi";
import { getApiErrorMessage } from "../../auth/utils/authErrors";
import { useToast } from "../../../providers/ToastProvider";
import type { DonorProfilePayload } from "../types/donors";
import type { BloodGroup } from "../../inventory/types/inventory";

import { PageHeader } from "../../../components/common/PageHeader";
import { LoadingState } from "../../../components/common/LoadingState";
import { ErrorState } from "../../../components/common/ErrorState";
import { Card } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";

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

const fieldClass =
  "min-h-11 w-full rounded-xl border border-outline bg-surface px-3 py-2.5 text-sm text-content outline-none transition placeholder:text-content-muted focus:border-brand focus:ring-4 focus:ring-brand/10";

const labelClass = "mb-1.5 block text-sm font-semibold text-content";

export function DonorProfilePage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [formOverride, setFormOverride] =
  useState<DonorProfilePayload | null>(null);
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

  const initialForm: DonorProfilePayload = profileQuery.data
  ? {
      blood_group: profileQuery.data.blood_group,
      date_of_birth: profileQuery.data.date_of_birth,
      weight_kg: profileQuery.data.weight_kg,
      city: profileQuery.data.city,
      pincode: profileQuery.data.pincode,
      is_available: profileQuery.data.is_available,
    }
  : EMPTY_FORM;

const form = formOverride ?? initialForm;

  const saveMutation = useMutation({
    mutationFn: donorsApi.saveMyProfile,
    onSuccess: (profile) => {
      queryClient.setQueryData(["my-donor-profile"], profile);
      setFormOverride({
  blood_group: profile.blood_group,
  date_of_birth: profile.date_of_birth,
  weight_kg: profile.weight_kg,
  city: profile.city,
  pincode: profile.pincode,
  is_available: profile.is_available,
});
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
    setFormOverride((current) => ({...(current ?? initialForm),[field]: value,}));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPageError("");

    if (!/^\d{6}$/.test(form.pincode)) {
      setPageError("Pincode must contain exactly 6 digits.");
      return;
    }

    if (!form.weight_kg || Number(form.weight_kg) <= 0) {
      setPageError("Enter a valid weight.");
      return;
    }

    saveMutation.mutate(form);
  }

  if (profileQuery.isLoading) {
    return <LoadingState message="Loading your donor profile..." fullPage />;
  }

  const isNotFound =
    isAxiosError(profileQuery.error) &&
    profileQuery.error.response?.status === 404;

  if (profileQuery.isError && !isNotFound) {
    return (
      <div className="mx-auto max-w-4xl">
        <ErrorState
          title="Unable to load donor profile"
          message={getApiErrorMessage(
            profileQuery.error,
            "Please check your connection and try again.",
          )}
          onRetry={() => void profileQuery.refetch()}
        />
      </div>
    );
  }

  const profile = profileQuery.data;
  const isExistingProfile = Boolean(profile);

  return (
    <div className="donor-profile-page mx-auto w-full max-w-5xl space-y-7 sm:space-y-8">
      <PageHeader
        eyebrow="Donor account"
        title={isExistingProfile ? "My donor profile" : "Complete your donor profile"}
        description="Keep your information up to date so blood banks can identify eligible donors."
      />

      {isExistingProfile && profile && (
        <>
          <section className="grid gap-4 sm:grid-cols-2">
            <Card>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-content-secondary">
                    Total donations
                  </p>
                  <p className="mt-3 text-3xl font-bold tracking-tight text-content">
                    {profile.total_donations}
                  </p>
                  <p className="mt-1 text-xs text-content-muted">
                    Successful donations recorded
                  </p>
                </div>
                <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                  <Droplet className="size-6" />
                </span>
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-content-secondary">
                    Total blood donated
                  </p>
                  <p className="mt-3 text-3xl font-bold tracking-tight text-content">
                    {profile.total_donated_ml.toLocaleString("en-IN")}
                    <span className="ml-2 text-base font-semibold text-content-secondary">
                      ml
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-content-muted">
                    Your recorded contribution
                  </p>
                </div>
                <span className="flex size-12 items-center justify-center rounded-2xl bg-success/10 text-success">
                  <Activity className="size-6" />
                </span>
              </div>
            </Card>
          </section>

          <Card
            className={
              profile.is_eligible
                ? "border-success/30 bg-success/5"
                : "border-warning/30 bg-warning/5"
            }
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <span
                  className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
                    profile.is_eligible
                      ? "bg-success/10 text-success"
                      : "bg-warning/10 text-warning"
                  }`}
                >
                  <ShieldCheck className="size-5" />
                </span>
                <div>
                  <h2 className="font-bold text-content">
                    Donation eligibility
                  </h2>
                  <p className="mt-1 text-sm text-content-secondary">
                    Your current eligibility status based on the latest donor information.
                  </p>
                </div>
              </div>

              <Badge
                variant={profile.is_eligible ? "success" : "warning"}
                dot
              >
                {profile.is_eligible ? "Eligible to donate" : "Not currently eligible"}
              </Badge>
            </div>

            {profile.ineligible_reasons.length > 0 && (
              <ul className="mt-4 space-y-2 border-t border-outline/70 pt-4 text-sm text-content-secondary">
                {profile.ineligible_reasons.map((reason, index) => (
                  <li key={`${reason}-${index}`} className="flex gap-2">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-warning" />
                    {reason}
                  </li>
                ))}
              </ul>
            )}

            {profile.next_eligible_date && (
              <div className="mt-4 flex items-center gap-2 border-t border-outline/70 pt-4 text-sm text-content-secondary">
                <CalendarDays className="size-4 text-content-muted" />
                Next eligible date:
                <strong className="text-content">
                  {formatDate(profile.next_eligible_date)}
                </strong>
              </div>
            )}
          </Card>
        </>
      )}

      <Card>
        <div className="mb-6 flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <Droplet className="size-5" />
          </span>
          <div>
            <h2 className="font-bold text-content">Personal donor details</h2>
            <p className="mt-1 text-sm text-content-secondary">
              {isExistingProfile
                ? "Review and update your donor information."
                : "Add your details to create your donor profile."}
            </p>
          </div>
        </div>

        {pageError && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger"
          >
            {pageError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <label>
              <span className={labelClass}>Blood group</span>
              <select
                required
                value={form.blood_group}
                onChange={(event) =>
                  updateField("blood_group", event.target.value as BloodGroup)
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
              <span className={labelClass}>Date of birth</span>
              <input
                type="date"
                required
                max={getToday()}
                value={form.date_of_birth}
                onChange={(event) =>
                  updateField("date_of_birth", event.target.value)
                }
                className={fieldClass}
              />
            </label>

            <label>
              <span className={labelClass}>Weight (kg)</span>
              <div className="relative">
                <Scale className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-content-muted" />
                <input
                  type="number"
                  min="1"
                  max="500"
                  step="0.1"
                  required
                  value={form.weight_kg}
                  onChange={(event) =>
                    updateField("weight_kg", event.target.value)
                  }
                  className={`${fieldClass} pl-10`}
                  placeholder="e.g. 62.5"
                />
              </div>
            </label>

            <label>
              <span className={labelClass}>City</span>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-content-muted" />
                <input
                  type="text"
                  maxLength={100}
                  required
                  value={form.city}
                  onChange={(event) => updateField("city", event.target.value)}
                  className={`${fieldClass} pl-10`}
                  placeholder="Enter your city"
                />
              </div>
            </label>

            <label>
              <span className={labelClass}>Pincode</span>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={form.pincode}
                onChange={(event) =>
                  updateField(
                    "pincode",
                    event.target.value.replace(/\D/g, "").slice(0, 6),
                  )
                }
                className={fieldClass}
                placeholder="6-digit pincode"
              />
            </label>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-outline bg-surface-muted/40 p-4">
            <input
              type="checkbox"
              checked={form.is_available}
              onChange={(event) =>
                updateField("is_available", event.target.checked)
              }
              className="mt-0.5 size-4 shrink-0 accent-[var(--color-brand)]"
            />
            <span>
              <span className="block text-sm font-semibold text-content">
                I am currently available to donate blood
              </span>
              <span className="mt-1 block text-xs leading-5 text-content-secondary">
                Turn this off whenever you are temporarily unavailable.
              </span>
            </span>
          </label>

          <div className="rounded-xl bg-surface-muted/60 p-4 text-xs leading-5 text-content-secondary">
            Eligibility is calculated by the server using your age, weight and donation history. Your last donation date cannot be edited here.
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-outline pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-content-muted">
              Your donor information is used for blood donation coordination.
            </p>
            <Button
              type="submit"
              size="lg"
              loading={saveMutation.isPending}
              leftIcon={!saveMutation.isPending ? <CheckCircle2 className="size-4" /> : undefined}
            >
              Save donor profile
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
