import { useMemo, useState } from "react";
import Seo from "@/components/Seo";
import SectionHeading from "@/components/SectionHeading";
import BearHug from "@/components/BearHug";
import { Button } from "@/components/ui/button";
import { Heart, Sparkles, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { useCreateValentineResponse, useValentineResponses } from "@/hooks/use-valentine";
import { useToast } from "@/hooks/use-toast";

function isoNow() {
  return new Date().toISOString();
}

export default function Home() {
  const { toast } = useToast();
  const { data: history } = useValentineResponses();
  const createResponse = useCreateValentineResponse();

  const [noCount, setNoCount] = useState(0);
  const [hug, setHug] = useState(false);

  const yesScale = useMemo(() => {
    // Slow growth at first, then quickly becomes inevitable.
    const base = 1 + Math.min(0.18 * noCount, 1.4);
    const extra = Math.max(0, noCount - 6) * 0.15;
    return Math.min(3.8, base + extra);
  }, [noCount]);

  const yesLabel = useMemo(() => {
    if (noCount === 0) return "Yes";
    if (noCount < 3) return "Yes, obviously";
    if (noCount < 6) return "Yes, please";
    return "Yes (no longer optional)";
  }, [noCount]);

  async function postAnswer(answer: "yes" | "no", nextNoCount: number) {
    await createResponse.mutateAsync({
      answer,
      noCount: nextNoCount,
      createdAtIso: isoNow(),
    });
  }

  const stats = useMemo(() => {
    const total = history?.length ?? 0;
    const yes = (history ?? []).filter((r) => r.answer === "yes").length;
    const no = (history ?? []).filter((r) => r.answer === "no").length;
    return { total, yes, no };
  }, [history]);

  return (
    <>
      <Seo
        title="Will you be my Valentine, Gloria Neema?"
        description="A cozy Valentine page dedicated to Gloria Neema with notes, photos, games, and quizzes."
        path="/"
      />

      <div className="space-y-8">
        <SectionHeading
          eyebrow="A question with a soft landing"
          title="Will you be my Valentine, Gloria Neema?"
          description="Take your time, Gloria. Explore the gallery, read notes, play games, or just press the button that feels right."
          testId="home-heading"
          right={
            <div className="flex flex-wrap gap-2">
              <div
                className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3 py-1 text-xs font-semibold text-muted-foreground"
                data-testid="home-stats"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                Gentle mode
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3 py-1 text-xs font-semibold text-muted-foreground">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                {stats.total} responses recorded
              </div>
            </div>
          }
        />

        <div className="grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
          <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-secondary/70 via-card/60 to-card/60 p-6 shadow-sm">
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute -left-12 -top-14 h-52 w-52 rounded-full bg-primary/12 blur-3xl" />
              <div className="absolute -bottom-12 -right-12 h-56 w-56 rounded-full bg-accent/10 blur-3xl" />
            </div>

            <div className="relative">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="font-display text-2xl" data-testid="home-card-title">
                    Gloria, the buttons are honest
                  </div>
                  <div className="mt-2 text-sm text-muted-foreground">
                    Gloria, pressing No makes Yes a little bigger. Eventually it becomes very
                    persuasive.
                  </div>
                </div>
                <div className="hidden sm:block">
                  <div className="grid h-12 w-12 place-items-center rounded-2xl border border-border/70 bg-card/60 shadow-sm">
                    <Heart className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-3xl border border-border/70 bg-card/60 p-5 shadow-sm">
                <div
                  className="relative mx-auto flex max-w-xl items-center justify-center gap-4"
                  style={{ height: 98 }}
                  data-testid="home-button-stage"
                >
                  <motion.div
                    style={{ transformOrigin: "center" }}
                    animate={{ scale: yesScale }}
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}
                    className="relative"
                  >
                    <Button
                      data-testid="btn-yes"
                      onClick={async () => {
                        const nextNoCount = noCount;
                        try {
                          await postAnswer("yes", nextNoCount);
                          setHug(true);
                        } catch (e: any) {
                          toast({
                            title: "Could not submit",
                            description: e?.message ?? "Something went wrong",
                            variant: "destructive",
                          });
                        }
                      }}
                      disabled={createResponse.isPending}
                      className="
                        relative z-10 h-14 rounded-2xl px-8 text-base font-semibold
                        bg-gradient-to-r from-primary to-primary/80 text-primary-foreground
                        shadow-lg shadow-primary/25
                        hover:shadow-xl hover:shadow-primary/30
                        active:shadow-md
                        transition-all duration-200
                        focus-visible:ring-4 focus-visible:ring-ring/20
                      "
                    >
                      {createResponse.isPending ? "Submitting..." : yesLabel}
                    </Button>

                    <div className="pointer-events-none absolute inset-0 -z-10 rounded-2xl bg-primary/20 blur-xl" />
                  </motion.div>

                  <div className="relative">
                    <Button
                      data-testid="btn-no"
                      variant="outline"
                      onClick={async () => {
                        const next = noCount + 1;
                        setNoCount(next);
                        try {
                          await postAnswer("no", next);
                        } catch (e: any) {
                          toast({
                            title: "Could not submit",
                            description: e?.message ?? "Something went wrong",
                            variant: "destructive",
                          });
                        }
                      }}
                      className="
                        h-14 rounded-2xl px-8 text-base font-semibold
                        border-border/70 bg-card/60 shadow-sm
                        hover:bg-[hsl(var(--primary)_/_0.08)] hover:border-primary/20 hover:-translate-y-0.5
                        active:translate-y-0
                        transition-all duration-200
                        focus-visible:ring-4 focus-visible:ring-ring/20
                      "
                    >
                      No
                    </Button>
                    <div
                      className="mt-2 text-center text-xs font-semibold text-muted-foreground"
                      data-testid="no-counter"
                    >
                      No clicks: {noCount}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
                  <span className="rounded-full border border-border/70 bg-card/50 px-3 py-1">
                    No reflow: Yes grows via transform
                  </span>
                  <span className="rounded-full border border-border/70 bg-card/50 px-3 py-1">
                    Each No is recorded
                  </span>
                  <span className="rounded-full border border-border/70 bg-card/50 px-3 py-1">
                    Yes triggers a hug
                  </span>
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-border/70 bg-card/60 p-4 shadow-sm">
                  <div className="text-xs font-semibold text-muted-foreground">Yes</div>
                  <div className="mt-2 font-display text-2xl" data-testid="stats-yes">
                    {stats.yes}
                  </div>
                </div>
                <div className="rounded-2xl border border-border/70 bg-card/60 p-4 shadow-sm">
                  <div className="text-xs font-semibold text-muted-foreground">No</div>
                  <div className="mt-2 font-display text-2xl" data-testid="stats-no">
                    {stats.no}
                  </div>
                </div>
                <div className="rounded-2xl border border-border/70 bg-card/60 p-4 shadow-sm">
                  <div className="text-xs font-semibold text-muted-foreground">Total</div>
                  <div className="mt-2 font-display text-2xl" data-testid="stats-total">
                    {stats.total}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <BearHug
            show={hug}
            message="I choose you, Gloria Neema. Thank you for being my favorite place to land."
            onDone={() => setHug(false)}
            testId="bear-hug"
          />
        </div>
      </div>
    </>
  );
}
