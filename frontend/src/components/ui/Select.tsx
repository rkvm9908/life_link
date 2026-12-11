
import {
  forwardRef,
  type SelectHTMLAttributes,
  type ReactNode,
} from "react";
import { ChevronDown } from "lucide-react";

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options?: SelectOption[];
  placeholder?: string;
  error?: string;
  leftIcon?: ReactNode;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    {
      options = [],
      placeholder,
      error,
      leftIcon,
      className = "",
      disabled,
      children,
      ...props
    },
    ref,
  ) {
    return (
      <div className="w-full">
        <div
          className={[
            "flex min-h-11 w-full items-center gap-2 rounded-xl border px-3",
            "bg-[var(--control-bg)] transition-all duration-200",
            error
              ? "border-danger"
              : "border-[var(--control-border)] focus-within:border-[var(--control-focus)]",
            disabled ? "cursor-not-allowed opacity-60" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {leftIcon && (
            <span className="shrink-0 text-content-muted">{leftIcon}</span>
          )}

          <select
            ref={ref}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            className={[
              "min-w-0 flex-1 appearance-none border-0 bg-transparent py-2",
              "text-sm text-[var(--control-text)] outline-none",
              "focus:outline-none focus:ring-0",
              "disabled:cursor-not-allowed",
              className,
            ].join(" ")}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}

            {children ??
              options.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                >
                  {option.label}
                </option>
              ))}
          </select>

          <ChevronDown
            aria-hidden="true"
            className="size-4 shrink-0 text-content-muted"
          />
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

Select.displayName = "Select";
