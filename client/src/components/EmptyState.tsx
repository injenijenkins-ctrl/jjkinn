import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  testId,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  testId?: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-secondary/60 via-card/50 to-card/50 p-8 text-center shadow-sm",
      )}
      data-testid={testId}
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-primary/10 blur-2xl" />
        <div className="absolute -bottom-10 -right-10 h-44 w-44 rounded-full bg-accent/10 blur-2xl" />
      </div>

      <div className="relative mx-auto grid max-w-md gap-3 place-items-center">
        <div className="grid h-14 w-14 place-items-center rounded-2xl border border-border/70 bg-card/70 shadow-sm">
          {icon}
        </div>
        <div className="font-display text-xl">{title}</div>
        <div className="text-sm text-muted-foreground">{description}</div>
        {actionLabel && onAction ? (
          <Button
            data-testid={testId ? `${testId}-action` : undefined}
            onClick={onAction}
            className="mt-2 rounded-2xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25"
          >
            {actionLabel}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
