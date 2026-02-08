import { motion } from "framer-motion";
import { Heart } from "lucide-react";

export default function BearHug({
  show,
  message,
  onDone,
  testId,
}: {
  show: boolean;
  message: string;
  onDone: () => void;
  testId?: string;
}) {
  if (!show) return null;

  return (
    <motion.div
      data-testid={testId}
      initial={{ opacity: 0, scale: 0.98, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: [0.2, 1, 0.2, 1] }}
      className="relative overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-secondary/70 via-card/60 to-card/60 p-6 shadow-lg"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-primary/12 blur-3xl" />
        <div className="absolute -bottom-12 -right-10 h-44 w-44 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <div className="relative grid gap-5 md:grid-cols-[220px_1fr] md:items-center">
        <div className="mx-auto">
          <motion.svg
            width="220"
            height="200"
            viewBox="0 0 220 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            initial="rest"
            animate="hug"
            className="drop-shadow-[0_18px_40px_rgba(64,10,30,0.18)]"
            aria-label="Bear hug animation"
          >
            <motion.g>
              {/* ears */}
              <circle cx="62" cy="52" r="22" fill="hsl(30 45% 82%)" />
              <circle cx="158" cy="52" r="22" fill="hsl(30 45% 82%)" />
              <circle cx="62" cy="52" r="12" fill="hsl(26 40% 72%)" opacity="0.9" />
              <circle cx="158" cy="52" r="12" fill="hsl(26 40% 72%)" opacity="0.9" />

              {/* body */}
              <rect
                x="44"
                y="58"
                width="132"
                height="124"
                rx="56"
                fill="hsl(30 45% 82%)"
              />

              {/* face patch */}
              <rect
                x="68"
                y="86"
                width="84"
                height="68"
                rx="34"
                fill="hsl(26 40% 72%)"
                opacity="0.9"
              />

              {/* eyes */}
              <circle cx="90" cy="110" r="5" fill="hsl(343 34% 12%)" opacity="0.9" />
              <circle cx="130" cy="110" r="5" fill="hsl(343 34% 12%)" opacity="0.9" />

              {/* nose */}
              <path
                d="M110 124c10 0 16 8 0 18c-16-10-10-18 0-18Z"
                fill="hsl(343 34% 12%)"
                opacity="0.85"
              />

              {/* arms */}
              <motion.path
                variants={{
                  rest: { d: "M54 136c-26 10-28 30-18 44c10 14 28 12 42-2c14-14 6-48-24-42Z" },
                  hug: { d: "M58 128c-26 10-30 28-22 44c8 16 30 16 48 2c16-12 8-54-26-48Z" },
                }}
                transition={{ duration: 0.55, ease: [0.2, 1, 0.2, 1] }}
                fill="hsl(30 45% 82%)"
              />
              <motion.path
                variants={{
                  rest: { d: "M166 136c26 10 28 30 18 44c-10 14-28 12-42-2c-14-14-6-48 24-42Z" },
                  hug: { d: "M162 128c26 10 30 28 22 44c-8 16-30 16-48 2c-16-12-8-54 26-48Z" },
                }}
                transition={{ duration: 0.55, ease: [0.2, 1, 0.2, 1] }}
                fill="hsl(30 45% 82%)"
              />

              {/* heart */}
              <motion.g
                initial={{ opacity: 0, y: 8, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.45, ease: [0.2, 1, 0.2, 1] }}
              >
                <path
                  d="M110 78c-8-10-22-8-28 2c-7 12 2 24 28 38c26-14 35-26 28-38c-6-10-20-12-28-2Z"
                  fill="hsl(343 78% 54%)"
                  opacity="0.95"
                />
              </motion.g>
            </motion.g>
          </motion.svg>
        </div>

        <div className="text-center md:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-3 py-1 text-xs font-semibold text-muted-foreground">
            <Heart className="h-3.5 w-3.5 text-primary" />
            Hug delivered
          </div>
          <h2 className="mt-3 font-display text-2xl sm:text-3xl" data-testid={testId ? `${testId}-title` : undefined}>
            Yes means yes, Gloria!
          </h2>
          <p
            className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base"
            data-testid={testId ? `${testId}-message` : undefined}
          >
            {message}
          </p>

          <button
            data-testid={testId ? `${testId}-continue` : undefined}
            onClick={onDone}
            className="
              mt-5 inline-flex items-center justify-center
              rounded-2xl px-5 py-3 text-sm font-semibold
              bg-gradient-to-r from-primary to-primary/80 text-primary-foreground
              shadow-lg shadow-primary/20
              hover:shadow-xl hover:shadow-primary/25 hover:-translate-y-0.5
              active:translate-y-0 active:shadow-md
              transition-all duration-200
              focus:outline-none focus-visible:ring-4 focus-visible:ring-ring/20
            "
          >
            Forever and ever
          </button>
        </div>
      </div>
    </motion.div>
  );
}
