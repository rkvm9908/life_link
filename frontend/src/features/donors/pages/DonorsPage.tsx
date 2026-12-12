
import "./DonorsPage.css";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  Users,
  X,
  Droplet,
  Scale,
  CalendarCheck,
} from "lucide-react";

import { donorsApi } from "../api/donorsApi";
import { BLOOD_GROUPS } from "../../inventory/types/inventory";
import type { DonorFilters } from "../types/donors";

import { PageHeader } from "../../../components/common/PageHeader";
import { LoadingState } from "../../../components/common/LoadingState";
import { EmptyState } from "../../../components/common/EmptyState";
import { ErrorState } from "../../../components/common/ErrorState";
import { Card } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";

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
    <Badge
      variant={eligible ? "success" : "warning"}
      dot
      title={eligible ? "Eligible to donate" : reasons.join("\n")}
    >
      {eligible ? "Eligible" : "Not eligible"}
    </Badge>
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
    <div className="donors-page space-y-7 sm:space-y-8">
      <PageHeader
        eyebrow="People management"
        title="Donor directory"
        description="Find registered donors and review their availability and eligibility."
        action={
          <Card padding="sm" className="flex min-w-40 items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <Users className="size-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-content-muted">
                Registered donors
              </p>
              <p className="text-xl font-bold tabular-nums text-content">
                {data?.count ?? "—"}
              </p>
            </div>
          </Card>
        }
      />

      <Card>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-content">Search and filters</h2>
            <p className="mt-1 text-xs text-content-muted">
              Server filters are applied to the full directory. Name search checks the current page.
            </p>
          </div>

          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              leftIcon={<X className="size-4" />}
            >
              Clear filters
            </Button>
          )}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <label className="relative block xl:col-span-2">
            <span className="sr-only">Search current page</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-content-muted" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, phone..."
              className="min-h-11 w-full rounded-xl border border-outline bg-surface px-3 py-2.5 pl-10 text-sm text-content outline-none transition placeholder:text-content-muted focus:border-brand focus:ring-4 focus:ring-brand/10"
            />
          </label>

          <label>
            <span className="sr-only">Blood group</span>
            <select
              value={filters.blood_group}
              onChange={(event) =>
                updateFilter("blood_group", event.target.value)
              }
              className="min-h-11 w-full rounded-xl border border-outline bg-surface px-3 py-2.5 text-sm text-content outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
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
              className="min-h-11 w-full rounded-xl border border-outline bg-surface px-3 py-2.5 text-sm text-content outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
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
              className="min-h-11 w-full rounded-xl border border-outline bg-surface px-3 py-2.5 text-sm text-content outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
            >
              <option value="">Any eligibility</option>
              <option value="true">Eligible</option>
              <option value="false">Not eligible</option>
            </select>
          </label>
        </div>

        <div className="mt-4 max-w-sm">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-content-secondary">
              City
            </span>
            <input
              value={filters.city}
              onChange={(event) => updateFilter("city", event.target.value)}
              placeholder="Filter by exact city"
              className="min-h-11 w-full rounded-xl border border-outline bg-surface px-3 py-2.5 text-sm text-content outline-none transition placeholder:text-content-muted focus:border-brand focus:ring-4 focus:ring-brand/10"
            />
          </label>
        </div>
      </Card>

      <Card padding="none" className="overflow-hidden">
        <div className="flex flex-col justify-between gap-2 border-b border-outline px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="font-bold text-content">Donor records</h2>
            <p className="mt-1 text-xs text-content-muted">
              Contact details are visible to authorized staff and administrators.
            </p>
          </div>

          <Badge variant={isError ? "danger" : "success"} dot>
            {isError ? "Connection issue" : isFetching ? "Updating" : "API connected"}
          </Badge>
        </div>

        {isError ? (
          <div className="p-5 sm:p-8">
            <ErrorState
              title="Donor records could not be loaded"
              message="Check your connection and try again."
              onRetry={() => void refetch()}
            />
          </div>
        ) : isPending ? (
          <LoadingState message="Loading donor records..." />
        ) : visibleDonors.length === 0 ? (
          <div className="p-5 sm:p-8">
            <EmptyState
              title="No matching donors"
              description="Try changing your filters or clearing the search."
              icon={<Users className="size-7" />}
              action={
                hasFilters ? (
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          </div>
        ) : (
          <>
            {/* Mobile donor cards */}
            <div className="donors-mobile-list md:hidden">
              {visibleDonors.map((donor) => (
                <article key={donor.id} className="donor-mobile-card">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-base font-bold text-brand">
                        {donor.user.full_name.charAt(0).toUpperCase()}
                      </span>

                      <div className="min-w-0">
                        <h3 className="break-words font-semibold text-content">
                          {donor.user.full_name}
                        </h3>
                        <p className="mt-1 break-all text-xs text-content-muted">
                          {donor.user.email}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-brand-soft px-2.5 py-2 text-sm font-bold text-brand">
                      <Droplet className="size-3.5" />
                      {donor.blood_group}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4">
                    <div className="min-w-0">
                      <p className="text-xs text-content-muted">Phone</p>
                      <p className="mt-1 break-all text-sm font-medium text-content">
                        {donor.user.phone || "—"}
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs text-content-muted">Location</p>
                      <p className="mt-1 flex items-center gap-1.5 break-words text-sm font-medium text-content">
                        <MapPin className="size-3.5 shrink-0 text-content-muted" />
                        {donor.city || "—"}
                      </p>
                      <p className="mt-1 pl-5 text-xs text-content-muted">
                        {donor.pincode || "—"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-content-muted">Age</p>
                      <p className="mt-1 text-sm font-medium text-content">
                        {donor.age} years
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-content-muted">Weight</p>
                      <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-content">
                        <Scale className="size-3.5 text-content-muted" />
                        {donor.weight_kg} kg
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-outline pt-4">
                    <Badge
                      variant={donor.is_available ? "success" : "neutral"}
                      dot
                    >
                      {donor.is_available ? "Available" : "Unavailable"}
                    </Badge>

                    <EligibilityBadge
                      eligible={donor.is_eligible}
                      reasons={donor.ineligible_reasons}
                    />
                  </div>

                  <div className="mt-3 flex items-center gap-2 text-sm text-content-secondary">
                    <CalendarCheck className="size-4 shrink-0 text-content-muted" />
                    <span className="text-xs text-content-muted">
                      Next eligible:
                    </span>
                    <span className="font-medium">
                      {donor.next_eligible_date ?? "—"}
                    </span>
                  </div>
                </article>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-surface-muted/70">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-content-muted">
                    <th className="px-6 py-4">Donor</th>
                    <th className="px-4 py-4">Blood group</th>
                    <th className="px-4 py-4">Location</th>
                    <th className="px-4 py-4">Age / Weight</th>
                    <th className="px-4 py-4">Availability</th>
                    <th className="px-4 py-4">Eligibility</th>
                    <th className="px-6 py-4">Next eligible</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-outline">
                  {visibleDonors.map((donor) => (
                    <tr
                      key={donor.id}
                      className="transition-colors hover:bg-surface-muted/50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-sm font-bold text-brand">
                            {donor.user.full_name.charAt(0).toUpperCase()}
                          </span>
                          <div>
                            <p className="font-semibold text-content">
                              {donor.user.full_name}
                            </p>
                            <p className="mt-1 text-xs text-content-muted">
                              {donor.user.email}
                            </p>
                            <p className="mt-1 text-xs text-content-secondary">
                              {donor.user.phone}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand-soft px-3 py-2 text-sm font-bold text-brand">
                          <Droplet className="size-3.5" />
                          {donor.blood_group}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1.5 text-sm font-medium text-content">
                          <MapPin className="size-3.5 text-content-muted" />
                          {donor.city}
                        </div>
                        <p className="mt-1 pl-5 text-xs text-content-muted">
                          {donor.pincode}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="text-sm font-medium text-content">
                          {donor.age} years
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-content-muted">
                          <Scale className="size-3" />
                          {donor.weight_kg} kg
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <Badge
                          variant={donor.is_available ? "success" : "neutral"}
                          dot
                        >
                          {donor.is_available ? "Available" : "Unavailable"}
                        </Badge>
                      </td>

                      <td className="px-4 py-4">
                        <EligibilityBadge
                          eligible={donor.is_eligible}
                          reasons={donor.ineligible_reasons}
                        />
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-sm text-content-secondary">
                          <CalendarCheck className="size-4 text-content-muted" />
                          {donor.next_eligible_date ?? "—"}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-outline px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-xs text-content-muted">
                Page {filters.page} · {data?.count ?? 0} total donor records
                {isFetching ? " · Updating..." : ""}
              </p>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!data?.previous || isFetching}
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
                  disabled={!data?.next || isFetching}
                  onClick={() => updateFilter("page", filters.page + 1)}
                  rightIcon={<ChevronRight className="size-4" />}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
