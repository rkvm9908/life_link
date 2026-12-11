
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import { getApiErrorMessage } from "../../auth/authErrors";
import type { RegisterPayload } from "../../types/auth";

export function RegisterPage() {
  const navigate = useNavigate();
  const { register, isRegistering } = useAuth();

  const [form, setForm] = useState<RegisterPayload>({
    email: "",
    full_name: "",
    phone: "",
    role: "donor",
    password: "",
  });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  function updateField<K extends keyof RegisterPayload>(
    field: K,
    value: RegisterPayload[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (form.password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      await register({
        ...form,
        email: form.email.trim(),
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
      });

      navigate("/login", {
        replace: true,
        state: { registrationSuccess: true },
      });
    } catch (registrationError) {
      setError(
        getApiErrorMessage(
          registrationError,
          "Unable to create your account. Please try again.",
        ),
      );
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-12 text-white">
      <section className="w-full max-w-lg rounded-2xl border border-white/10 bg-slate-900 p-8 shadow-2xl">
        <Link to="/" className="text-2xl font-bold tracking-tight">
          <span className="text-red-400">Life</span>Link
        </Link>

        <h1 className="mt-8 text-3xl font-bold">Create your account</h1>
        <p className="mt-2 text-sm text-slate-400">
          Join LifeLink and become part of the community.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label htmlFor="full_name" className="mb-2 block text-sm font-medium">
              Full name
            </label>
            <input
              id="full_name"
              type="text"
              autoComplete="name"
              required
              maxLength={150}
              value={form.full_name}
              onChange={(event) => updateField("full_name", event.target.value)}
              placeholder="Your full name"
              className="w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-red-400"
            />
          </div>

          <div>
            <label htmlFor="register_email" className="mb-2 block text-sm font-medium">
              Email address
            </label>
            <input
              id="register_email"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(event) => updateField("email", event.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-red-400"
            />
          </div>

          <div>
            <label htmlFor="phone" className="mb-2 block text-sm font-medium">
              Phone number <span className="text-slate-500">(optional)</span>
            </label>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={(event) => updateField("phone", event.target.value)}
              placeholder="Your phone number"
              className="w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-red-400"
            />
          </div>

          <div>
            <label htmlFor="role" className="mb-2 block text-sm font-medium">
              I want to join as
            </label>
            <select
              id="role"
              value={form.role}
              onChange={(event) =>
                updateField("role", event.target.value as "donor" | "recipient")
              }
              className="w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-red-400"
            >
              <option value="donor">Blood donor</option>
              <option value="recipient">Blood recipient</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="register_password"
              className="mb-2 block text-sm font-medium"
            >
              Password
            </label>
            <input
              id="register_password"
              type="password"
              autoComplete="new-password"
              required
              value={form.password}
              onChange={(event) => updateField("password", event.target.value)}
              placeholder="Create a strong password"
              className="w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-red-400"
            />
          </div>

          <div>
            <label
              htmlFor="confirm_password"
              className="mb-2 block text-sm font-medium"
            >
              Confirm password
            </label>
            <input
              id="confirm_password"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Enter your password again"
              className="w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-red-400"
            />
          </div>

          <button
            type="submit"
            disabled={isRegistering}
            className="w-full rounded-lg bg-red-600 px-5 py-3 font-semibold transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isRegistering ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-red-400 hover:text-red-300"
          >
            Log in
          </Link>
        </p>
      </section>
    </main>
  );
}
