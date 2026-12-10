
import { ArrowRight, Droplet, HeartPulse, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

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
