
import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title = "Nothing here yet",
  description = "There is no data to display right now.",
  icon,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={[
        "flex w-full flex-col items-center justify-center rounded-2xl",
        "border border-dashed border-outline bg-surface px-5 py-12 text-center",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-surface-muted text-content-muted">
        {icon ?? <Inbox className="size-7" />}
      </div>

      <h3 className="text-base font-bold text-content">{title}</h3>

      <p className="mt-1.5 max-w-md text-sm leading-6 text-content-secondary">
        {description}
      </p>

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
