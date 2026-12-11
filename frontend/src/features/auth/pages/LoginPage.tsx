import "./LoginPage.css";
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { getApiErrorMessage } from "../utils/authErrors";
import { AuthShell } from "../components/AuthShell";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { FormField } from "../../../components/ui/FormField";

interface LoginLocationState {
  registrationSuccess?: boolean;
  message?: string;
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoggingIn } = useAuth();

  const state = (location.state ?? {}) as LoginLocationState;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    try {
      await login({ email: email.trim(), password });
      navigate("/dashboard", { replace: true });
    } catch (loginError) {
      setError(
        getApiErrorMessage(loginError, "Unable to log in. Please try again."),
      );
    }
  }

  return (
    <AuthShell
      eyebrow="WELCOME BACK"
      title="Good to see you again."
      description="Sign in to continue your LifeLink journey and stay connected to the community."
      footer={
        <>
          New to LifeLink?{" "}
          <Link to="/register" className="font-bold text-brand transition hover:underline">
            Create your account
          </Link>
        </>
      }
    >
      {state.registrationSuccess && (
        <div
          role="status"
          className="mb-5 flex gap-3 rounded-2xl border border-success/20 bg-success/5 p-4 text-sm text-content"
        >
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-success" />
          <p>Your account has been created. You can now sign in.</p>
        </div>
      )}

      {state.message && (
        <div
          role="status"
          className="mb-5 flex gap-3 rounded-2xl border border-success/20 bg-success/5 p-4 text-sm text-content"
        >
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-success" />
          <p>{state.message}</p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="login-form space-y-5">
        <FormField label="Email address" htmlFor="login-email" required>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            leftIcon={<Mail className="size-4" />}
          />
        </FormField>

        <FormField label="Password" htmlFor="login-password" required>
          <Input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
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

        <div className="-mt-2 flex justify-end">
          <Link
            to="/forgot-password"
            className="text-sm font-semibold text-brand transition hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" fullWidth size="lg" loading={isLoggingIn}>
          Sign in to LifeLink
        </Button>
      </form>

      <div className="mt-6 flex items-center justify-center gap-2 text-xs text-content-muted">
        <ShieldCheck className="size-4 text-success" />
        Your account is protected by secure sign-in.
      </div>
    </AuthShell>
  );
}
