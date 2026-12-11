
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Droplet, HeartPulse, ShieldCheck } from "lucide-react";

interface AuthShellProps {
  children: ReactNode;
  eyebrow: string;
  title: string;
  description: string;
  footer?: ReactNode;
}

export function AuthShell({
  children,
  eyebrow,
  title,
  description,
  footer,
}: AuthShellProps) {
  return (
    <main className="min-h-screen bg-surface text-content lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden min-h-screen overflow-hidden bg-[#101827] px-10 py-10 text-white lg:flex lg:flex-col xl:px-16">
        <div className="pointer-events-none absolute -left-40 top-1/4 size-[34rem] rounded-full border border-white/[0.06]" />
        <div className="pointer-events-none absolute -left-20 top-[32%] size-[25rem] rounded-full border border-white/[0.08]" />
        <div className="pointer-events-none absolute -bottom-40 -right-32 size-[34rem] rounded-full bg-rose-600/20 blur-3xl" />

        <Link to="/" className="relative z-10 inline-flex w-fit items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-rose-600 shadow-lg shadow-rose-950/40">
            <Droplet className="size-6 fill-white text-white" />
          </span>
          <span className="text-2xl font-extrabold tracking-tight">
            Life<span className="text-rose-400">Link</span>
          </span>
        </Link>

        <div className="relative z-10 my-auto max-w-xl py-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-300/20 bg-rose-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-rose-200">
            <span className="size-2 rounded-full bg-rose-400 shadow-[0_0_12px_rgba(251,113,133,0.9)]" />
            A community that cares
          </div>

          <h2 className="mt-8 text-5xl font-extrabold leading-[1.12] tracking-tight xl:text-6xl">
            One small act.
            <span className="mt-2 block text-rose-400">A lifetime of hope.</span>
          </h2>

          <p className="mt-7 max-w-lg text-base leading-8 text-slate-300 xl:text-lg">
            Every donor can make a difference. Every request deserves care.
            LifeLink brings people and blood banks together when it matters most.
          </p>

          <div className="mt-12 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-5 backdrop-blur-sm">
              <span className="flex size-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
                <HeartPulse className="size-5" />
              </span>
              <p className="mt-4 font-semibold">People first</p>
              <p className="mt-1 text-sm leading-6 text-slate-400">
                A connected community built around helping one another.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-5 backdrop-blur-sm">
              <span className="flex size-10 items-center justify-center rounded-xl bg-sky-400/15 text-sky-300">
                <ShieldCheck className="size-5" />
              </span>
              <p className="mt-4 font-semibold">Responsible access</p>
              <p className="mt-1 text-sm leading-6 text-slate-400">
                Dedicated access for donors, recipients and operations teams.
              </p>
            </div>
          </div>

          <div className="mt-12 flex items-center gap-3 border-t border-white/10 pt-6">
            <div className="flex -space-x-2">
              {["D", "R", "S"].map((letter, index) => (
                <span
                  key={letter}
                  className={[
                    "flex size-9 items-center justify-center rounded-full border-2 border-[#101827] text-xs font-bold text-white",
                    index === 0 ? "bg-rose-600" : index === 1 ? "bg-indigo-600" : "bg-emerald-600",
                  ].join(" ")}
                >
                  {letter}
                </span>
              ))}
            </div>
            <p className="text-xs leading-5 text-slate-400">
              Donors · Recipients · Care teams
              <span className="block font-semibold text-slate-200">
                Connected through LifeLink
              </span>
            </p>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          © {new Date().getFullYear()} LifeLink. Every drop matters.
        </p>
      </aside>

      <section className="flex min-h-screen flex-col">
        <header className="flex items-center justify-between px-5 py-5 sm:px-8 lg:justify-end lg:px-12">
          <Link to="/" className="inline-flex items-center gap-2 lg:hidden">
            <span className="flex size-9 items-center justify-center rounded-xl bg-brand text-white">
              <Droplet className="size-5 fill-white" />
            </span>
            <span className="text-xl font-extrabold tracking-tight">
              Life<span className="text-brand">Link</span>
            </span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-content-secondary transition hover:text-brand"
          >
            Back to home
            <ArrowUpRight className="size-4" />
          </Link>
        </header>

        <div className="flex flex-1 items-center justify-center px-5 pb-10 pt-4 sm:px-8 lg:px-12">
          <div className="w-full max-w-[440px]">
            <div className="mb-7">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">
                {eyebrow}
              </p>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-content sm:text-4xl">
                {title}
              </h1>
              <p className="mt-3 text-sm leading-7 text-content-secondary sm:text-base">
                {description}
              </p>
            </div>

            {children}

            {footer && (
              <div className="mt-7 border-t border-outline pt-6 text-center text-sm text-content-secondary">
                {footer}
              </div>
            )}

            <p className="mt-8 text-center text-[11px] leading-5 text-content-muted">
              LifeLink helps connect donors, recipients and blood bank teams.
              Always follow your healthcare professional's guidance.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
