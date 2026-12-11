
import { LoaderCircle } from "lucide-react";

interface LoadingStateProps {
  message?: string;
  fullPage?: boolean;
  className?: string;
}

export function LoadingState({
  message = "Loading...",
  fullPage = false,
  className = "",
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        "flex w-full flex-col items-center justify-center gap-3",
        fullPage ? "min-h-[60vh]" : "min-h-40 py-10",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex size-12 items-center justify-center rounded-2xl bg-brand-soft">
        <LoaderCircle className="size-6 animate-spin text-brand" />
      </div>

      <p className="text-sm font-medium text-content-secondary">{message}</p>
      <span className="sr-only">Please wait</span>
    </div>
  );
}
