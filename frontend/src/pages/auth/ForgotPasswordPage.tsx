
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

import { authApi } from "../../auth/authApi";
import { getApiErrorMessage } from "../../auth/authErrors";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await authApi.requestPasswordReset(email.trim());
      setSuccess(response.detail);
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "Unable to process your request. Please try again.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-12 text-white">
      <section className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-8 shadow-2xl">
        <Link to="/" className="text-2xl font-bold tracking-tight">
          <span className="text-red-400">Life</span>Link
        </Link>

        <h1 className="mt-8 text-3xl font-bold">Forgot password?</h1>

        <p className="mt-2 text-sm text-slate-400">
          Enter your registered email address. If an account exists,
          we will send you a password reset link.
        </p>

        {error && (
          <div role="alert" className="mt-6 rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div role="status" className="mt-6 rounded-lg border border-green-400/30 bg-green-500/10 px-4 py-3 text-sm text-green-300">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium">
              Email address
            </label>

            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-red-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-red-600 px-5 py-3 font-semibold transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send reset link"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Remembered your password?{" "}
          <Link to="/login" className="font-semibold text-red-400 hover:text-red-300">
            Back to login
          </Link>
        </p>
      </section>
    </main>
  );
}
