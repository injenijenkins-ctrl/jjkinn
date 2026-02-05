import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export default function SectionHeading({
  eyebrow,
  title,
  description,
  right,
  testId,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  right?: ReactNode;
  testId?: string;
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <div
            className="inline-flex items-center rounded-full border border-border/70 bg-card/60 px-3 py-1 text-xs font-semibold text-muted-foreground"
            data-testid={testId ? `${testId}-eyebrow` : undefined}
          >
            {eyebrow}
          </div>
        ) : null}
        <h1
          className={cn(
            "mt-3 font-display text-3xl leading-[1.05] sm:text-4xl",
            "bg-gradient-to-b from-foreground to-foreground/70 bg-clip-text text-transparent",
          )}
          data-testid={testId ? `${testId}-title` : undefined}
        >
          {title}
        </h1>
        {description ? (
          <p
            className="mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base"
            data-testid={testId ? `${testId}-description` : undefined}
          >
            {description}
          </p>
        ) : null}
      </div>

      {right ? <div className="shrink-0">{right}</div> : null}
    </div>
  );
}
