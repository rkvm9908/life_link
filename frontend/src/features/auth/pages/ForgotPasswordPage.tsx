
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail, Send, ShieldCheck } from "lucide-react";

import { authApi } from "../api/authApi";
import { getApiErrorMessage } from "../utils/authErrors";
import { AuthShell } from "../components/AuthShell";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { FormField } from "../../../components/ui/FormField";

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
    <AuthShell
      eyebrow="ACCOUNT RECOVERY"
      title="Let's get you back in."
      description="Enter the email address linked to your LifeLink account. We'll help you with the next step."
      footer={
        <>
          Remembered your password?{" "}
          <Link to="/login" className="font-bold text-brand transition hover:underline">
            Sign in instead
          </Link>
        </>
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      {success ? (
        <div className="rounded-2xl border border-success/20 bg-success/5 p-5">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-success/10 text-success">
            <Mail className="size-6" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-content">Check your inbox</h2>
          <p role="status" className="mt-2 text-sm leading-7 text-content-secondary">
            {success}
          </p>
          <p className="mt-3 break-all text-sm font-semibold text-content">{email}</p>
          <div className="mt-5 flex items-start gap-2 rounded-xl bg-surface-muted p-3 text-xs leading-5 text-content-muted">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
            If you don't see the email, check your spam folder too.
          </div>
          <Button
            fullWidth
            variant="outline"
            className="mt-5"
            leftIcon={<ArrowLeft className="size-4" />}
            onClick={() => {
              setSuccess("");
              setEmail("");
            }}
          >
            Try another email
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="mb-6 flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <Mail className="size-7" />
          </div>

          <FormField label="Registered email address" htmlFor="recovery-email" required>
            <Input
              id="recovery-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              leftIcon={<Mail className="size-4" />}
            />
          </FormField>

          <Button type="submit" fullWidth size="lg" loading={loading} leftIcon={<Send className="size-4" />}>
            Send password reset link
          </Button>

          <p className="text-center text-xs leading-5 text-content-muted">
            For your security, only use a reset link sent to your registered email address.
          </p>
        </form>
      )}
    </AuthShell>
  );
}
