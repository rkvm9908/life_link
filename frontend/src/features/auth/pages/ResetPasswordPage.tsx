
import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, Eye, EyeOff, KeyRound, LockKeyhole, ShieldCheck } from "lucide-react";

import { authApi } from "../api/authApi";
import { getApiErrorMessage } from "../utils/authErrors";
import { AuthShell } from "../components/AuthShell";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { FormField } from "../../../components/ui/FormField";

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const uid = searchParams.get("uid") ?? "";
  const token = searchParams.get("token") ?? "";
  const hasValidLink = Boolean(uid && token);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!hasValidLink) {
      setError("This password reset link is invalid or incomplete.");
      return;
    }

    if (password.length < 8) {
      setError("Your new password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("The passwords you entered do not match.");
      return;
    }

    setLoading(true);

    try {
      await authApi.confirmPasswordReset({
        uid,
        token,
        new_password: password,
      });

      navigate("/login", {
        replace: true,
        state: { message: "Password reset successful. Please sign in with your new password." },
      });
    } catch (resetError) {
      setError(
        getApiErrorMessage(
          resetError,
          "Unable to reset your password. The link may have expired.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="SECURE YOUR ACCOUNT"
      title="Choose a new password."
      description="Create a new password to securely access your LifeLink account again."
      footer={
        <>
          Back to{" "}
          <Link to="/login" className="font-bold text-brand transition hover:underline">
            sign in
          </Link>
        </>
      }
    >
      {!hasValidLink ? (
        <div className="rounded-2xl border border-warning/20 bg-warning/5 p-5">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-warning/10 text-warning">
            <KeyRound className="size-6" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-content">Reset link unavailable</h2>
          <p className="mt-2 text-sm leading-7 text-content-secondary">
            This link is missing required information. Request a fresh password reset link to continue.
          </p>
          <Link
            to="/forgot-password"
            className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
          >
            Request a new link
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-brand/15 bg-brand-soft/50 p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface text-brand">
              <ShieldCheck className="size-5" />
            </span>
            <p className="text-xs leading-6 text-content-secondary">
              Choose a password that you haven't used for this account before. Keep it private.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <FormField label="New password" htmlFor="new-password" required hint="At least 8 characters.">
              <Input
                id="new-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your new password"
                leftIcon={<LockKeyhole className="size-4" />}
                rightElement={
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((value) => !value)}
                    className="rounded-lg p-1.5 text-content-muted transition hover:bg-surface-muted hover:text-content"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                }
              />
            </FormField>

            <FormField label="Confirm new password" htmlFor="confirm-new-password" required>
              <Input
                id="confirm-new-password"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Enter your new password again"
                leftIcon={<LockKeyhole className="size-4" />}
                rightElement={
                  <button
                    type="button"
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    className="rounded-lg p-1.5 text-content-muted transition hover:bg-surface-muted hover:text-content"
                  >
                    {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                }
              />
            </FormField>

            {password && confirmPassword && (
              <p className={[
                "flex items-center gap-2 text-xs font-medium",
                password === confirmPassword ? "text-success" : "text-danger",
              ].join(" ")}>
                <CheckCircle2 className="size-4" />
                {password === confirmPassword
                  ? "Passwords match"
                  : "Passwords do not match yet"}
              </p>
            )}

            <Button type="submit" fullWidth size="lg" loading={loading}>
              Update password
            </Button>
          </form>
        </>
      )}
    </AuthShell>
  );
}
