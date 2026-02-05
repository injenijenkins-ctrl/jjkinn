import { PropsWithChildren } from "react";
import { Link, useLocation } from "wouter";
import { useTheme } from "next-themes";
import {
  Gamepad2,
  GalleryHorizontalEnd,
  Heart,
  Moon,
  NotebookPen,
  Sparkles,
  Sun,
  ClipboardList,
} from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const nav = [
  { href: "/", label: "Valentine", icon: Heart, testId: "nav-home" },
  { href: "/gallery", label: "Gallery", icon: GalleryHorizontalEnd, testId: "nav-gallery" },
  { href: "/notes", label: "Love Notes", icon: NotebookPen, testId: "nav-notes" },
  { href: "/games", label: "Games", icon: Gamepad2, testId: "nav-games" },
  { href: "/quizzes", label: "Quizzes", icon: ClipboardList, testId: "nav-quizzes" },
];

function LogoMark() {
  return (
    <div className="relative">
      <div className="absolute -inset-2 rounded-2xl bg-gradient-to-br from-primary/25 via-accent/20 to-transparent blur-xl" />
      <div className="relative grid h-12 w-12 place-items-center rounded-2xl border border-border bg-card shadow-sm">
        <Sparkles className="h-6 w-6 text-primary" aria-hidden="true" />
      </div>
    </div>
  );
}

export default function AppShell({ children }: PropsWithChildren) {
  const [location] = useLocation();
  const { theme, setTheme } = useTheme();

  return (
    <div className="relative min-h-dvh mesh-romance">
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute left-[-8%] top-[-10%] h-[26rem] w-[26rem] rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute right-[-10%] top-[10%] h-[22rem] w-[22rem] rounded-full bg-accent/15 blur-3xl" />
        <div className="absolute bottom-[-18%] left-[20%] h-[28rem] w-[28rem] rounded-full bg-[hsl(25_85%_68%_/_0.14)] blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[320px_1fr] lg:gap-8">
          <aside className="relative">
            <div className="sticky top-6">
              <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-card/70 shadow-premium backdrop-blur">
                <div className="absolute inset-0 grain" />
                <div className="relative p-5">
                  <div className="flex items-center gap-4">
                    <LogoMark />
                    <div className="min-w-0">
                      <div className="font-display text-lg font-bold leading-none">
                        Love Link
                      </div>
                      <div className="mt-1 text-sm text-muted-foreground">
                        A tiny world made for you
                      </div>
                    </div>

                    <div className="ml-auto">
                      <Button
                        data-testid="theme-toggle"
                        variant="outline"
                        size="icon"
                        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                        className="rounded-2xl border-border/70 bg-card/60 shadow-sm hover:bg-card"
                        aria-label="Toggle theme"
                      >
                        {theme === "dark" ? (
                          <Sun className="h-4 w-4" />
                        ) : (
                          <Moon className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <Separator className="my-5 bg-border/70" />

                  <nav className="space-y-1">
                    {nav.map((item) => {
                      const active = location === item.href;
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          data-testid={item.testId}
                          className={cn(
                            "group relative flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold transition-all duration-200",
                            "hover:bg-[hsl(var(--primary)_/_0.08)] hover:shadow-sm",
                            active
                              ? "bg-[hsl(var(--primary)_/_0.12)] text-foreground shadow-sm"
                              : "text-muted-foreground",
                          )}
                        >
                          <span
                            className={cn(
                              "grid h-10 w-10 place-items-center rounded-2xl border transition-all duration-200",
                              active
                                ? "border-primary/20 bg-gradient-to-br from-primary/18 to-accent/10"
                                : "border-border/70 bg-card/60 group-hover:border-primary/20",
                            )}
                          >
                            <Icon
                              className={cn(
                                "h-5 w-5",
                                active ? "text-primary" : "text-muted-foreground",
                              )}
                              aria-hidden="true"
                            />
                          </span>
                          <span className="truncate">{item.label}</span>

                          {active ? (
                            <motion.span
                              layoutId="navActivePill"
                              className="absolute inset-0 -z-10 rounded-2xl ring-1 ring-primary/15"
                              transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            />
                          ) : null}
                        </Link>
                      );
                    })}
                  </nav>

                  <Separator className="my-5 bg-border/70" />

                  <div className="rounded-2xl border border-border/70 bg-gradient-to-br from-secondary/70 via-card/60 to-card/60 p-4">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-semibold">Quick tip</div>
                      <Sparkles className="h-4 w-4 text-primary" />
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Add photos, write notes, play games, and take quizzes—then come back to
                      the Valentine page when you are ready.
                    </p>
                  </div>

                  <div className="mt-4 rounded-2xl border border-border/70 bg-card/60 p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 grid h-9 w-9 place-items-center rounded-2xl bg-[hsl(var(--accent)_/_0.14)]">
                        <Heart className="h-4 w-4 text-[hsl(var(--accent))]" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold">Made to feel safe</div>
                        <div className="mt-1 text-xs text-muted-foreground">
                          No sign-in. No pressure. Just warmth.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 hidden rounded-3xl border border-border/60 bg-card/60 p-4 text-xs text-muted-foreground shadow-sm backdrop-blur lg:block">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <span>Tip: Open on mobile for extra cozy vibes.</span>
                </div>
              </div>
            </div>
          </aside>

          <main className="min-w-0">
            <motion.div
              initial={{ opacity: 0, y: 10, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.55, ease: [0.2, 1, 0.2, 1] }}
              className="rounded-[1.75rem] border border-border/60 bg-card/70 shadow-premium backdrop-blur"
            >
              <div className="p-4 sm:p-6 lg:p-8">{children}</div>
            </motion.div>

            <footer className="mx-auto mt-6 max-w-3xl px-2 text-center text-xs text-muted-foreground">
              <div className="rounded-2xl border border-border/60 bg-card/50 px-4 py-3 shadow-sm backdrop-blur">
                Built with care. If something feels too intense, you can close the tab and
                come back anytime.
              </div>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}
