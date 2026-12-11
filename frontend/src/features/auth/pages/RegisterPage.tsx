
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye, EyeOff, HeartHandshake, Mail, Phone, ShieldCheck, UserRound,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { getApiErrorMessage } from "../utils/authErrors";
import type { RegisterPayload } from "../types/auth";
import { AuthShell } from "../components/AuthShell";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { FormField } from "../../../components/ui/FormField";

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
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== confirmPassword) {
      setError("The passwords you entered do not match.");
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
    <AuthShell
      eyebrow="JOIN THE COMMUNITY"
      title="Your kindness can save a life."
      description="Create your LifeLink account. Choose how you want to contribute and get connected."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-bold text-brand transition hover:underline">
            Sign in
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

      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Full name" htmlFor="register-name" required>
          <Input
            id="register-name"
            type="text"
            autoComplete="name"
            maxLength={150}
            required
            value={form.full_name}
            onChange={(event) => updateField("full_name", event.target.value)}
            placeholder="Enter your full name"
            leftIcon={<UserRound className="size-4" />}
          />
        </FormField>

        <FormField label="Email address" htmlFor="register-email" required>
          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
            placeholder="you@example.com"
            leftIcon={<Mail className="size-4" />}
          />
        </FormField>

        <FormField label="Phone number" htmlFor="register-phone" hint="Optional — helps with account contact.">
          <Input
            id="register-phone"
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={(event) => updateField("phone", event.target.value)}
            placeholder="Your contact number"
            leftIcon={<Phone className="size-4" />}
          />
        </FormField>

        <FormField label="How would you like to join?" htmlFor="register-role" required>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              aria-pressed={form.role === "donor"}
              onClick={() => updateField("role", "donor")}
              className={[
                "rounded-2xl border p-4 text-left transition-all",
                form.role === "donor"
                  ? "border-brand bg-brand-soft ring-2 ring-brand/10"
                  : "border-outline bg-surface hover:border-brand/40",
              ].join(" ")}
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600">
                <HeartHandshake className="size-5" />
              </span>
              <span className="mt-3 block text-sm font-bold text-content">Donor</span>
              <span className="mt-1 block text-xs leading-5 text-content-muted">
                I want to donate blood.
              </span>
            </button>

            <button
              type="button"
              aria-pressed={form.role === "recipient"}
              onClick={() => updateField("role", "recipient")}
              className={[
                "rounded-2xl border p-4 text-left transition-all",
                form.role === "recipient"
                  ? "border-brand bg-brand-soft ring-2 ring-brand/10"
                  : "border-outline bg-surface hover:border-brand/40",
              ].join(" ")}
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600">
                <ShieldCheck className="size-5" />
              </span>
              <span className="mt-3 block text-sm font-bold text-content">Recipient</span>
              <span className="mt-1 block text-xs leading-5 text-content-muted">
                I need blood support.
              </span>
            </button>
          </div>
        </FormField>

        <FormField label="Create password" htmlFor="register-password" required hint="Use at least 8 characters.">
          <Input
            id="register-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            minLength={8}
            required
            value={form.password}
            onChange={(event) => updateField("password", event.target.value)}
            placeholder="Create a strong password"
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

        <FormField label="Confirm password" htmlFor="confirm-password" required>
          <Input
            id="confirm-password"
            type={showConfirmPassword ? "text" : "password"}
            autoComplete="new-password"
            minLength={8}
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Enter the same password again"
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

        <p className="text-xs leading-5 text-content-muted">
          By creating an account, you agree to use LifeLink responsibly and provide accurate information.
        </p>

        <Button type="submit" fullWidth size="lg" loading={isRegistering}>
          Create my account
        </Button>
      </form>
    </AuthShell>
  );
}
