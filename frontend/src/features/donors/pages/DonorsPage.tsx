import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Search,
  Users,
  X,
} from "lucide-react";

import { donorsApi } from "../api/donorsApi";
import { BLOOD_GROUPS } from "../../inventory/types/inventory";
import type { DonorFilters } from "../types/donors";

const initialFilters: DonorFilters = {
  page: 1,
  blood_group: "",
  city: "",
  is_available: "",
  eligible: "",
};

function EligibilityBadge({
  eligible,
  reasons,
}: {
  eligible: boolean;
  reasons: string[];
}) {
  return (
    <span
      title={
        eligible
          ? "Eligible to donate"
          : reasons.join("\n")
      }
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
        eligible
          ? "bg-emerald-50 text-emerald-700"
          : "bg-amber-50 text-amber-700"
      }`}
    >
      {eligible ? "Eligible" : "Not eligible"}
    </span>
  );
}

export function DonorsPage() {
  const [filters, setFilters] = useState<DonorFilters>(initialFilters);
  const [search, setSearch] = useState("");

  const {
    data,
    isPending,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["donors", filters],
    queryFn: () => donorsApi.getDonors(filters),
  });

  const visibleDonors = useMemo(() => {
    const donors = data?.results ?? [];
    const term = search.trim().toLowerCase();

    if (!term) return donors;

    return donors.filter((donor) =>
      [
        donor.user.full_name,
        donor.user.email,
        donor.user.phone,
        donor.city,
        donor.blood_group,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  }, [data?.results, search]);

  function updateFilter<K extends keyof DonorFilters>(
    key: K,
    value: DonorFilters[K],
  ) {
    setFilters((current) => ({
      ...current,
      [key]: value,
      page: 1,
    }));
  }

  function clearFilters() {
    setFilters(initialFilters);
    setSearch("");
  }

  const hasFilters =
    Boolean(filters.blood_group) ||
    Boolean(filters.city) ||
    Boolean(filters.is_available) ||
    Boolean(filters.eligible) ||
    Boolean(search);

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-red-700">
            PEOPLE
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Donor directory
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500 sm:text-base">
            Find donors and review their availability and donation eligibility.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <span className="flex size-10 items-center justify-center rounded-xl bg-red-50 text-red-700">
            <Users className="size-5" />
          </span>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Registered donors
            </p>
            <p className="text-xl font-bold tabular-nums text-slate-950">
              {data?.count ?? "—"}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-bold text-slate-900">
              Search and filters
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Filters are applied by the server. Name search checks the current page.
            </p>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-red-700"
            >
              <X className="size-4" />
              Clear filters
            </button>
          )}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <label className="relative block xl:col-span-2">
            <span className="sr-only">Search current page</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, phone..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-red-400 focus:ring-4 focus:ring-red-50"
            />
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
            <span className="sr-only">Availability</span>
            <select
              value={filters.is_available}
              onChange={(event) =>
                updateFilter("is_available", event.target.value)
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
            >
              <option value="">Any availability</option>
              <option value="true">Available</option>
              <option value="false">Unavailable</option>
            </select>
          </label>

          <label>
            <span className="sr-only">Eligibility</span>
            <select
              value={filters.eligible}
              onChange={(event) =>
                updateFilter("eligible", event.target.value)
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
            >
              <option value="">Any eligibility</option>
              <option value="true">Eligible</option>
              <option value="false">Not eligible</option>
            </select>
          </label>
        </div>

        <div className="mt-3 max-w-sm">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-500">
              City
            </span>
            <input
              value={filters.city}
              onChange={(event) => updateFilter("city", event.target.value)}
              placeholder="Filter by exact city"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-red-400 focus:ring-4 focus:ring-red-50"
            />
          </label>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="font-bold text-slate-950">
              Donor records
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Contact details are visible to authorized staff and administrators.
            </p>
          </div>

          <span className="text-xs font-medium text-slate-500">
            {isFetching ? "Updating..." : "Live API data"}
          </span>
        </div>

        {isError ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <AlertCircle className="size-8 text-red-600" />
            <h3 className="mt-4 font-semibold text-slate-900">
              Donor records could not be loaded
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Check your connection and try again.
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-5 rounded-xl bg-red-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800"
            >
              Try again
            </button>
          </div>
        ) : isPending ? (
          <div className="space-y-4 p-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-12 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : visibleDonors.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Users className="mx-auto size-9 text-slate-300" />
            <h3 className="mt-4 font-semibold text-slate-900">
              No matching donors
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Try changing your filters or clearing the search.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-6 py-4">Donor</th>
                    <th className="px-4 py-4">Blood group</th>
                    <th className="px-4 py-4">Location</th>
                    <th className="px-4 py-4">Age / Weight</th>
                    <th className="px-4 py-4">Availability</th>
                    <th className="px-4 py-4">Eligibility</th>
                    <th className="px-6 py-4">Next eligible</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {visibleDonors.map((donor) => (
                    <tr
                      key={donor.id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-900">
                          {donor.user.full_name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {donor.user.email}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {donor.user.phone}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <span className="inline-flex rounded-lg bg-red-50 px-3 py-1.5 text-sm font-bold text-red-700">
                          {donor.blood_group}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <p className="text-sm font-medium text-slate-800">
                          {donor.city}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {donor.pincode}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="text-sm font-medium text-slate-800">
                          {donor.age} years
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {donor.weight_kg} kg
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            donor.is_available
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {donor.is_available ? "Available" : "Unavailable"}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <EligibilityBadge
                          eligible={donor.is_eligible}
                          reasons={donor.ineligible_reasons}
                        />
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {donor.next_eligible_date ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-xs text-slate-500">
                Page {filters.page} · {data?.count ?? 0} total donor records
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!data?.previous || isFetching}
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
                  disabled={!data?.next || isFetching}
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
      </section>
    </div>
  );
}