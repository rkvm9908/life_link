import "./RecipientProfilePage.css";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import { recipientApi } from "../api/recipientApi";
import { getApiErrorMessage } from "../../auth/utils/authErrors";
import { useToast } from "../../../providers/ToastProvider";
import type { RecipientProfilePayload } from "../types/recipient";

const EMPTY_FORM: RecipientProfilePayload = {
  date_of_birth: "",
  address: "",
  city: "",
  pincode: "",
};

export function RecipientProfilePage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [formOverride, setFormOverride] =
  useState<RecipientProfilePayload | null>(null);
  const [pageError, setPageError] = useState("");

  const profileQuery = useQuery({
    queryKey: ["my-recipient-profile"],
    queryFn: recipientApi.getMyProfile,
    retry: (failureCount, error) => {
      if (isAxiosError(error) && error.response?.status === 404) {
        return false;
      }
      return failureCount < 2;
    },
  });

 const initialForm: RecipientProfilePayload = profileQuery.data
  ? {
      date_of_birth: profileQuery.data.date_of_birth ?? "",
      address: profileQuery.data.address,
      city: profileQuery.data.city,
      pincode: profileQuery.data.pincode,
    }
  : EMPTY_FORM;

  const form = formOverride ?? initialForm;

  const saveMutation = useMutation({
    mutationFn: recipientApi.saveMyProfile,
    onSuccess: (profile) => {
      queryClient.setQueryData(["my-recipient-profile"], profile);
      setFormOverride({
        date_of_birth: profile.date_of_birth ?? "",
        address: profile.address,
        city: profile.city,
        pincode: profile.pincode,
      });
      setPageError("");
      showToast({
        type: "success",
        message: "Recipient profile saved successfully.",
      });
    },
    onError: (error) => {
      setPageError(
        getApiErrorMessage(error, "Unable to save your profile."),
      );
      showToast({
        type: "error",
        message: "Could not save recipient profile.",
      });
    },
  });

  function updateField<K extends keyof RecipientProfilePayload>(
    field: K,
    value: RecipientProfilePayload[K],
  ) {
    setFormOverride((current) => ({...(current ?? initialForm),[field]: value,}));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPageError("");

    if (!form.city.trim()) {
      setPageError("Please enter your city.");
      return;
    }

    if (!form.pincode.trim()) {
      setPageError("Please enter your pincode.");
      return;
    }

    saveMutation.mutate({
      ...form,
      city: form.city.trim(),
      pincode: form.pincode.trim(),
      address: form.address.trim(),
    });
  }

  if (profileQuery.isLoading) {
    return <p className="p-6 text-slate-500">Loading recipient profile...</p>;
  }

  const isNotFound =
    isAxiosError(profileQuery.error) &&
    profileQuery.error.response?.status === 404;

  if (profileQuery.isError && !isNotFound) {
    return (
      <div className="p-6" role="alert">
        <p className="text-red-600">
          {getApiErrorMessage(
            profileQuery.error,
            "Unable to load recipient profile.",
          )}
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
    <section className="recipient-profile-page mx-auto w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
        {isExistingProfile
          ? "My Recipient Profile"
          : "Complete Your Recipient Profile"}
      </h1>

      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Keep your contact and location details updated so blood requests
        can be coordinated with you.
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
          <label
            htmlFor="recipient_dob"
            className="mb-2 block text-sm font-medium"
          >
            Date of birth
          </label>
          <input
            id="recipient_dob"
            type="date"
            max={new Date().toISOString().slice(0, 10)}
            value={form.date_of_birth}
            onChange={(event) =>
              updateField("date_of_birth", event.target.value)
            }
            className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-600 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="recipient_address"
            className="mb-2 block text-sm font-medium"
          >
            Address
          </label>
          <textarea
            id="recipient_address"
            rows={3}
            maxLength={500}
            value={form.address}
            onChange={(event) =>
              updateField("address", event.target.value)
            }
            placeholder="Enter your address"
            className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-600 dark:text-white"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="recipient_city"
              className="mb-2 block text-sm font-medium"
            >
              City
            </label>
            <input
              id="recipient_city"
              type="text"
              required
              maxLength={100}
              value={form.city}
              onChange={(event) => updateField("city", event.target.value)}
              placeholder="Your city"
              className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-600 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="recipient_pincode"
              className="mb-2 block text-sm font-medium"
            >
              Pincode
            </label>
            <input
              id="recipient_pincode"
              type="text"
              required
              maxLength={12}
              value={form.pincode}
              onChange={(event) =>
                updateField("pincode", event.target.value.trimStart())
              }
              placeholder="Your pincode"
              className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-600 dark:text-white"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saveMutation.isPending}
          className="w-full rounded-lg bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saveMutation.isPending ? "Saving..." : "Save recipient profile"}
        </button>
      </form>
    </section>
  );
}