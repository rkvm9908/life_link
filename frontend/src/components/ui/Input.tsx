
import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: ReactNode;
  rightElement?: ReactNode;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input(
    {
      leftIcon,
      rightElement,
      error,
      className = "",
      disabled,
      ...props
    },
    ref,
  ) {
    return (
      <div className="w-full">
        <div
          className={[
            "flex min-h-11 w-full items-center gap-2",
            "rounded-xl border bg-[var(--control-bg)] px-3",
            "transition-all duration-200",
            error
              ? "border-danger"
              : "border-[var(--control-border)] focus-within:border-[var(--control-focus)]",
            disabled ? "cursor-not-allowed opacity-60" : "",
          ].filter(Boolean).join(" ")}
        >
          {leftIcon && (
            <span className="shrink-0 text-content-muted">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            className={[
              "min-w-0 flex-1 border-0 bg-transparent py-2",
              "text-sm text-[var(--control-text)] outline-none",
              "placeholder:text-[var(--control-placeholder)]",
              "focus:outline-none focus:ring-0",
              "disabled:cursor-not-allowed",
              className,
            ].join(" ")}
            {...props}
          />

          {rightElement && (
            <span className="shrink-0">
              {rightElement}
            </span>
          )}
        </div>

        {error && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
