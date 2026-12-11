
import { forwardRef, type TextareaHTMLAttributes } from "react";

interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    { error, className = "", disabled, ...props },
    ref,
  ) {
    return (
      <div className="w-full">
        <textarea
          ref={ref}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className={[
            "min-h-28 w-full resize-y rounded-xl border px-3.5 py-3",
            "bg-[var(--control-bg)] text-sm text-[var(--control-text)]",
            "placeholder:text-[var(--control-placeholder)]",
            "outline-none transition-all duration-200",
            "focus:border-[var(--control-focus)] focus:ring-4 focus:ring-brand/10",
            "disabled:cursor-not-allowed disabled:opacity-60",
            error ? "border-danger" : "border-[var(--control-border)]",
            className,
          ]
            .filter(Boolean)
            .join(" ")}
          {...props}
        />

        {error && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Textarea.displayName = "Textarea";
