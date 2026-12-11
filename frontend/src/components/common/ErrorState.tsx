
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "../ui/Button";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  message = "We couldn't load this information. Please try again.",
  onRetry,
  retryLabel = "Try again",
  className = "",
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={[
        "flex w-full flex-col items-center justify-center rounded-2xl",
        "border border-danger/20 bg-surface px-5 py-12 text-center",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-danger/10 text-danger">
        <AlertCircle className="size-7" />
      </div>

      <h3 className="text-base font-bold text-content">{title}</h3>

      <p className="mt-1.5 max-w-md text-sm leading-6 text-content-secondary">
        {message}
      </p>

      {onRetry && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          leftIcon={<RefreshCw className="size-4" />}
          onClick={onRetry}
          className="mt-5"
        >
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
