
import {
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Clock3,
  Droplet,
  HeartHandshake,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { stockApi } from "../../inventory/api/stockApi";
import { BLOOD_GROUPS } from "../../inventory/types/inventory";

const benefits = [
  {
    number: "01",
    icon: HeartHandshake,
    title: "People helping people",
    description:
      "Bring donors and recipients closer through a more connected blood donation experience.",
  },
  {
    number: "02",
    icon: ShieldCheck,
    title: "Built around trust",
    description:
      "Role-based access helps keep important donor, recipient and blood bank information protected.",
  },
  {
    number: "03",
    icon: Activity,
    title: "Stock visibility",
    description:
      "View current blood group availability and make more informed enquiries with the blood bank.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create your account",
    description: "Join as a donor or recipient and set up your profile.",
  },
  {
    number: "02",
    title: "Connect with support",
    description: "Use LifeLink to find the right pathway for your blood needs.",
  },
  {
    number: "03",
    title: "Make an impact",
    description: "Help your community move closer to timely blood support.",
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

  const totalUnits = stockData
    ? BLOOD_GROUPS.reduce(
        (total, group) => total + (stockData.stock[group] ?? 0),
        0,
      )
    : null;

  return (
    <main className="min-h-screen overflow-hidden bg-[#faf9f6] text-slate-900">
      {/* Navigation */}
      <header className="relative z-20 border-b border-slate-200/70 bg-[#faf9f6]/95 backdrop-blur">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8"
        >
          <Link to="/" className="group flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-[#b91c36] text-white shadow-lg shadow-rose-900/15 transition-transform group-hover:-rotate-6">
              <Droplet className="size-6 fill-current" />
            </span>
            <span>
              <span className="block text-xl font-extrabold tracking-tight text-slate-950">
                LifeLink<span className="text-[#c32942]">.</span>
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                Every drop connects
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-5">
            <a
              href="#how-it-works"
              className="hidden text-sm font-semibold text-slate-600 transition hover:text-[#b91c36] sm:inline-flex"
            >
              How it works
            </a>
            <a
              href="#blood-stock"
              className="hidden text-sm font-semibold text-slate-600 transition hover:text-[#b91c36] sm:inline-flex"
            >
              Blood availability
            </a>
            <Link
              to="/login"
              className="rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 sm:px-4"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-[#b91c36] px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-900/15 transition hover:-translate-y-0.5 hover:bg-[#a3162e] sm:px-5"
            >
              Join LifeLink
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative isolate">
        <div className="pointer-events-none absolute -right-40 -top-32 -z-10 size-[34rem] rounded-full bg-rose-100/70 blur-3xl" />
        <div className="pointer-events-none absolute -left-40 bottom-0 -z-10 size-80 rounded-full bg-orange-100/50 blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:pb-28 lg:pt-28">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/80 px-4 py-2 shadow-sm">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-rose-400 opacity-50" />
                <span className="relative inline-flex size-2 rounded-full bg-[#c32942]" />
              </span>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#a51d35]">
                A little help can mean everything
              </span>
            </div>

            <h1 className="mt-8 max-w-3xl font-[Manrope] text-5xl font-extrabold leading-[1.08] tracking-[-0.055em] text-slate-950 sm:text-6xl lg:text-[4.6rem]">
              One connection.
              <span className="mt-2 block text-[#bd263f]">
                A lifetime of
              </span>
              <span className="block">possibilities.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Behind every blood request is a person, a family and a story.
              LifeLink helps bring blood donors, recipients and blood bank
              teams together through one connected platform.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex min-h-14 items-center justify-center gap-3 rounded-2xl bg-[#b91c36] px-7 text-sm font-bold text-white shadow-xl shadow-rose-900/20 transition hover:-translate-y-1 hover:bg-[#a3162e]"
              >
                Become part of LifeLink
                <ArrowRight className="size-5" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex min-h-14 items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white/80 px-7 text-sm font-bold text-slate-700 transition hover:border-slate-300 hover:bg-white"
              >
                Discover how it works
                <ArrowDown className="size-4" />
              </a>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-slate-200/80 pt-7">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-rose-100 text-[#b91c36]">
                  <Users className="size-5" />
                </span>
                <span className="text-sm font-semibold text-slate-600">
                  Community first
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <ShieldCheck className="size-5" />
                </span>
                <span className="text-sm font-semibold text-slate-600">
                  Privacy conscious
                </span>
              </div>
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto w-full max-w-[34rem] lg:ml-auto">
            <div className="absolute -inset-5 rounded-[3rem] bg-gradient-to-br from-rose-200/70 via-orange-100/50 to-transparent blur-2xl" />

            <div className="relative overflow-hidden rounded-[2.5rem] bg-[#171923] p-6 text-white shadow-2xl shadow-slate-900/20 sm:p-9">
              <div className="absolute -right-24 -top-28 size-80 rounded-full border border-white/[0.07]" />
              <div className="absolute -right-12 -top-16 size-56 rounded-full border border-white/[0.08]" />
              <div className="absolute -bottom-36 -left-28 size-80 rounded-full bg-[#b91c36]/20 blur-3xl" />

              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
                    The LifeLink mission
                  </span>
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    Together
                  </span>
                </div>

                <div className="relative mx-auto my-12 flex aspect-square max-w-[19rem] items-center justify-center">
                  <div className="absolute inset-0 rounded-full border border-white/10" />
                  <div className="absolute inset-7 rounded-full border border-dashed border-rose-300/30" />
                  <div className="absolute inset-14 rounded-full bg-gradient-to-br from-rose-500/20 to-orange-300/5 ring-1 ring-rose-300/20" />
                  <div className="relative flex size-36 items-center justify-center rounded-[2.5rem] bg-gradient-to-br from-[#df4059] to-[#a81732] shadow-[0_20px_70px_rgba(190,30,60,0.4)] rotate-[-8deg]">
                    <Droplet className="size-20 fill-white text-white" />
                  </div>

                  <div className="absolute left-0 top-10 flex items-center gap-2 rounded-2xl border border-white/10 bg-[#252733] px-3 py-2.5 shadow-xl">
                    <span className="flex size-8 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
                      <HeartHandshake className="size-4" />
                    </span>
                    <span className="text-xs font-bold">Donors</span>
                  </div>

                  <div className="absolute bottom-9 right-0 flex items-center gap-2 rounded-2xl border border-white/10 bg-[#252733] px-3 py-2.5 shadow-xl">
                    <span className="flex size-8 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
                      <Users className="size-4" />
                    </span>
                    <span className="text-xs font-bold">Recipients</span>
                  </div>

                  <div className="absolute right-3 top-0 flex size-10 items-center justify-center rounded-2xl border border-white/10 bg-[#252733] text-rose-300">
                    <Activity className="size-5" />
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur">
                  <p className="text-sm font-bold text-white">
                    Every connection matters.
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    A shared platform for people who want to give, people who
                    need support, and teams who make it happen.
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-3 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl shadow-slate-900/10 sm:flex">
              <span className="flex size-11 items-center justify-center rounded-xl bg-rose-50 text-[#b91c36]">
                <Droplet className="size-6 fill-current" />
              </span>
              <span>
                <span className="block text-sm font-extrabold text-slate-900">
                  Give with purpose
                </span>
                <span className="mt-0.5 block text-xs text-slate-500">
                  Be someone's reason to hope
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Blood stock */}
      <section
        id="blood-stock"
        className="scroll-mt-10 border-y border-slate-200/70 bg-white"
      >
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-[#b91c36]">
                <Activity className="size-4" />
                Blood stock overview
              </div>
              <h2 className="mt-4 font-[Manrope] text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Availability at a glance.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500">
                Explore the currently listed blood units across the LifeLink
                inventory.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-[#faf9f6] px-5 py-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-rose-100 text-[#b91c36]">
                <Droplet className="size-5 fill-current" />
              </span>
              <span>
                <span className="block text-2xl font-extrabold tabular-nums text-slate-950">
                  {stockLoading ? "—" : stockError ? "—" : totalUnits}
                </span>
                <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                  Total available units
                </span>
              </span>
            </div>
          </div>

          {stockLoading ? (
            <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {BLOOD_GROUPS.map((group) => (
                <div
                  key={group}
                  className="animate-pulse rounded-2xl border border-slate-100 bg-[#faf9f6] p-5"
                >
                  <div className="h-3 w-14 rounded bg-slate-200" />
                  <div className="mt-5 h-8 w-12 rounded bg-slate-200" />
                  <div className="mt-3 h-2 w-20 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : stockError ? (
            <div
              role="alert"
              className="mt-9 rounded-2xl border border-rose-200 bg-rose-50 p-6"
            >
              <p className="font-bold text-rose-800">
                Blood stock is temporarily unavailable.
              </p>
              <p className="mt-1 text-sm text-rose-700">
                Please try again later or contact the responsible blood bank
                for current availability.
              </p>
            </div>
          ) : (
            <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {BLOOD_GROUPS.map((group) => (
                <article
                  key={group}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-[#faf9f6] p-5 transition duration-300 hover:-translate-y-1 hover:border-rose-200 hover:bg-white hover:shadow-xl hover:shadow-rose-900/[0.06] sm:p-6"
                >
                  <div className="absolute -right-8 -top-8 size-24 rounded-full bg-rose-100/60 transition-transform duration-500 group-hover:scale-150" />
                  <div className="relative flex items-start justify-between">
                    <span className="text-sm font-bold text-slate-500">
                      {group}
                    </span>
                    <span className="flex size-8 items-center justify-center rounded-xl bg-white text-[#bd263f] shadow-sm">
                      <Droplet className="size-4 fill-current" />
                    </span>
                  </div>
                  <p className="relative mt-5 font-[Manrope] text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                    {stockData?.stock[group] ?? 0}
                  </p>
                  <div className="relative mt-2 flex items-center gap-2">
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    <span className="text-xs font-medium text-slate-500">
                      Available units
                    </span>
                  </div>
                  <span className="absolute bottom-0 left-0 h-1 w-0 bg-[#bd263f] transition-all duration-300 group-hover:w-full" />
                </article>
              ))}
            </div>
          )}

          <div className="mt-6 flex flex-col gap-2 border-t border-slate-100 pt-5 text-xs leading-5 text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-center gap-2">
              <Clock3 className="size-3.5" />
              {stockData?.updated_at
                ? `Last updated ${new Intl.DateTimeFormat("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(new Date(stockData.updated_at))}`
                : "Availability refreshes every 60 seconds"}
            </span>
            <span>
              Confirm availability with the responsible blood bank before
              clinical decisions.
            </span>
          </div>
        </div>
      </section>

      {/* Why LifeLink */}
      <section className="relative overflow-hidden bg-[#f3f0eb]">
        <div className="pointer-events-none absolute -right-28 top-10 size-80 rounded-full border border-rose-200/60" />
        <div className="pointer-events-none absolute -right-12 top-24 size-48 rounded-full border border-rose-200/50" />

        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="max-w-2xl">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#b91c36]">
              Why LifeLink
            </span>
            <h2 className="mt-4 font-[Manrope] text-3xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl">
              More than a platform.
              <span className="block text-[#bd263f]">
                A bridge between lives.
              </span>
            </h2>
            <p className="mt-5 max-w-xl text-base leading-8 text-slate-600">
              We bring the important parts of the blood donation journey into
              one organised place, so people and teams can stay connected.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {benefits.map(({ number, icon: Icon, title, description }) => (
              <article
                key={number}
                className="group rounded-3xl border border-white bg-white/80 p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl hover:shadow-slate-900/[0.06] sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-[#b91c36] transition group-hover:bg-[#b91c36] group-hover:text-white">
                    <Icon className="size-6" />
                  </span>
                  <span className="font-[Manrope] text-sm font-extrabold tracking-widest text-slate-300">
                    {number}
                  </span>
                </div>
                <h3 className="mt-8 text-xl font-extrabold tracking-tight text-slate-900">
                  {title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {description}
                </p>
                <div className="mt-7 h-px w-full bg-slate-100">
                  <div className="h-px w-10 bg-[#bd263f] transition-all duration-300 group-hover:w-full" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="scroll-mt-10 bg-white px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#b91c36]">
              Getting started
            </span>
            <h2 className="mt-4 font-[Manrope] text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              A simple path to make a difference.
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">
              Start with a few steps. Be part of a community built around
              giving and support.
            </p>
          </div>

          <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
            {steps.map((step, index) => (
              <div key={step.number} className="relative text-center">
                {index < steps.length - 1 && (
                  <div className="absolute left-[calc(50%+3.5rem)] right-[calc(-50%+3.5rem)] top-7 hidden border-t border-dashed border-rose-200 md:block" />
                )}
                <div className="relative mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#b91c36] font-[Manrope] text-lg font-extrabold text-white shadow-lg shadow-rose-900/15">
                  {step.number}
                </div>
                <h3 className="mt-6 text-lg font-extrabold text-slate-900">
                  {step.title}
                </h3>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-slate-500">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#171923] px-6 py-14 text-center shadow-2xl shadow-slate-900/10 sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute -left-24 -top-36 size-80 rounded-full bg-rose-600/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-40 -right-16 size-96 rounded-full bg-orange-400/10 blur-3xl" />

          <div className="relative mx-auto max-w-2xl">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-rose-300/20 bg-rose-400/10 text-rose-300">
              <HeartHandshake className="size-7" />
            </span>
            <h2 className="mt-7 font-[Manrope] text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Someone out there needs
              <span className="block text-rose-300">a connection like yours.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              Whether you want to donate, need support, or help manage the
              process, there's a place for you in LifeLink.
            </p>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl bg-[#d63851] px-7 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#e34860]"
              >
                Join the community
                <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex min-h-13 items-center justify-center rounded-xl border border-white/20 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Sign in to your account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-[#faf9f6]">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#b91c36] text-white">
              <Droplet className="size-5 fill-current" />
            </span>
            <span>
              <span className="block font-extrabold tracking-tight text-slate-950">
                LifeLink.
              </span>
              <span className="block text-xs text-slate-500">
                Every drop connects.
              </span>
            </span>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-slate-500">
            <a href="#how-it-works" className="transition hover:text-[#b91c36]">
              How it works
            </a>
            <a href="#blood-stock" className="transition hover:text-[#b91c36]">
              Blood availability
            </a>
            <Link to="/login" className="transition hover:text-[#b91c36]">
              Log in
            </Link>
            <Link to="/register" className="transition hover:text-[#b91c36]">
              Register
            </Link>
          </div>

          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} LifeLink. Made for a caring community.
          </p>
        </div>
      </footer>
    </main>
  );
}
