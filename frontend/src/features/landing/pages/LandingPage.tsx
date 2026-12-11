
import { ArrowRight, Droplet, HeartPulse, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { stockApi } from "../../inventory/api/stockApi";
import { BLOOD_GROUPS } from "../../inventory/types/inventory";

const highlights = [
  {
    icon: Droplet,
    title: "Live blood availability",
    description:
      "Find the blood groups you need and understand current availability.",
  },
  {
    icon: HeartPulse,
    title: "Make every donation count",
    description:
      "Help connect eligible donors with people who need blood.",
  },
  {
    icon: ShieldCheck,
    title: "A safer donation process",
    description:
      "Role-based access helps protect donor and recipient information.",
  },
];

export function LandingPage() {
  const {
    data: stockData,
    isPending: stockLoading,
    isError: stockError,
  } = useQuery({
    queryKey: ["public-blood-stock"],
    queryFn: stockApi.getPublicStock,
    refetchInterval: 60_000,
  });
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5"
        >
          <Link to="/" className="flex items-center gap-2">
            <span className="flex size-10 items-center justify-center rounded-xl bg-red-600">
              <Droplet aria-hidden="true" className="size-6 fill-white" />
            </span>
            <span className="text-xl font-bold tracking-tight">LifeLink</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold transition hover:bg-red-500"
            >
              Join LifeLink
            </Link>
          </div>
        </nav>
      </header>

      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-24 md:grid-cols-2 md:items-center md:py-32">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-red-400/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-300">
            <span className="size-2 rounded-full bg-red-400" />
            Every drop matters
          </span>

          <h1 className="mt-8 max-w-2xl text-5xl font-bold leading-tight tracking-tight sm:text-6xl">
            Give blood.
            <span className="block text-red-400">Share life.</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
            LifeLink brings blood donors and people in need closer together.
            Find support, make a donation, and help save lives in your
            community.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3.5 font-semibold transition hover:bg-red-500"
            >
              Get started
              <ArrowRight aria-hidden="true" className="size-5" />
            </Link>

            <a
              href="#how-it-helps"
              className="rounded-xl border border-white/20 px-6 py-3.5 font-semibold text-slate-200 transition hover:bg-white/10"
            >
              Learn more
            </a>
          </div>
        </div>

        <div className="relative mx-auto flex aspect-square w-full max-w-md items-center justify-center">
          <div className="absolute inset-8 rounded-full border border-red-400/20" />
          <div className="absolute inset-16 rounded-full border border-red-400/20" />
          <div className="flex size-48 items-center justify-center rounded-full bg-red-600/15 ring-1 ring-red-400/30">
            <Droplet
              aria-hidden="true"
              className="size-28 fill-red-500 text-red-500"
            />
          </div>
          <span className="absolute right-8 top-12 rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-slate-200 shadow-xl">
            Donate with care
          </span>
          <span className="absolute bottom-12 left-4 rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-slate-200 shadow-xl">
            Help save lives
          </span>
        </div>
      </section>
        <section className="border-t border-white/10 bg-slate-900/80">
  <div className="mx-auto max-w-7xl px-6 py-16">
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-red-400">
          Live availability
        </p>
        <h2 className="mt-3 text-3xl font-bold text-white">
          Blood stock across LifeLink
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Current available, non-expired blood units.
        </p>
      </div>

      {stockData?.updated_at && (
        <p className="text-xs text-slate-500">
          Updated{" "}
          {new Intl.DateTimeFormat("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          }).format(new Date(stockData.updated_at))}
        </p>
      )}
    </div>

    {stockLoading ? (
      <p className="mt-8 text-slate-400">Loading blood availability...</p>
    ) : stockError ? (
      <p role="alert" className="mt-8 text-red-300">
        Blood stock is temporarily unavailable. Please try again later.
      </p>
    ) : (
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {BLOOD_GROUPS.map((group) => (
          <article
            key={group}
            className="rounded-2xl border border-white/10 bg-slate-950 p-5"
          >
            <p className="text-sm font-medium text-slate-400">
              {group} blood
            </p>
            <p className="mt-3 text-3xl font-bold text-white">
              {stockData?.stock[group] ?? 0}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Available units
            </p>
          </article>
        ))}
      </div>
    )}

    <p className="mt-6 text-xs leading-5 text-slate-500">
      Availability refreshes every 60 seconds. Confirm stock with the
      responsible blood bank before making clinical decisions.
    </p>
  </div>
</section>
      <section
        id="how-it-helps"
        className="border-t border-white/10 bg-slate-900/60"
      >
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-red-400">
              Why LifeLink
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Connecting people through the power of giving.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {highlights.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="rounded-2xl border border-white/10 bg-slate-950 p-7"
              >
                <span className="flex size-12 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                  <Icon aria-hidden="true" className="size-6" />
                </span>
                <h3 className="mt-6 text-lg font-semibold">{title}</h3>
                <p className="mt-3 leading-7 text-slate-400">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 px-6 py-8 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} LifeLink. Built to help save lives.
      </footer>
    </main>
  );
}
