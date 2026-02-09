import { useMemo, useState, useEffect } from "react";
import Seo from "@/components/Seo";
import SectionHeading from "@/components/SectionHeading";
import EmptyState from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuizQuestions } from "@/hooks/use-quizzes";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, ClipboardList, HelpCircle, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import SweetMessage from "@/components/SweetMessage";

const SWEET_MESSAGES = [
  "You're doing amazing, Gloria!",
  "Sending you a big virtual hug!",
  "I'm so proud of you!",
  "You're so thoughtful.",
  "Mwah! A virtual kiss for you.",
  "I love how you think.",
  "You're my favorite human.",
  "Every answer of yours is special.",
];

type QuizId = "relationship" | "favorites" | "reflective";

const quizMeta: Record<QuizId, { title: string; description: string }> = {
  relationship: {
    title: "Relationship Quiz",
    description: "Little questions about us. Purely for fun.",
  },
  favorites: {
    title: "Favorites Quiz",
    description: "Tiny details that make a day feel special.",
  },
  reflective: {
    title: "Reflective Journey",
    description: "A gentle space for you to express your heart.",
  },
};

type Choice = "A" | "B" | "C" | "D";

export default function Quizzes() {
  const { toast } = useToast();

  return (
    <>
      <Seo
        title="Quizzes"
        description="Two playful quizzes with explanations."
        path="/quizzes"
      />

      <div className="space-y-7">
        <SectionHeading
          eyebrow="Curiosity, not judgment"
          title="The Gloria Neema Quiz"
          description="How well do you know Gloria Neema? Pick a quiz and find out."
          testId="quizzes-heading"
        />

        <Tabs defaultValue="relationship" className="w-full" data-testid="quizzes-tabs">
          <TabsList className="grid w-full grid-cols-3 rounded-2xl bg-card/60 p-1 shadow-sm h-auto">
            <TabsTrigger
              data-testid="quiz-tab-relationship"
              value="relationship"
              className="rounded-xl data-[state=active]:bg-[hsl(var(--primary)_/_0.14)] py-2"
            >
              Relationship
            </TabsTrigger>
            <TabsTrigger
              data-testid="quiz-tab-favorites"
              value="favorites"
              className="rounded-xl data-[state=active]:bg-[hsl(var(--primary)_/_0.14)] py-2"
            >
              Favorites
            </TabsTrigger>
            <TabsTrigger
              data-testid="quiz-tab-reflective"
              value="reflective"
              className="rounded-xl data-[state=active]:bg-[hsl(var(--primary)_/_0.14)] py-2"
            >
              Reflective
            </TabsTrigger>
          </TabsList>

          <TabsContent value="relationship" className="mt-5">
            <QuizPanel
              quizId="relationship"
              onToast={(t, d, v) => toast({ title: t, description: d, variant: v as any })}
            />
          </TabsContent>

          <TabsContent value="favorites" className="mt-5">
            <QuizPanel
              quizId="favorites"
              onToast={(t, d, v) => toast({ title: t, description: d, variant: v as any })}
            />
          </TabsContent>

          <TabsContent value="reflective" className="mt-5">
            <QuizPanel
              quizId="reflective"
              onToast={(t, d, v) => toast({ title: t, description: d, variant: v as any })}
            />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}

function QuizPanel({
  quizId,
  onToast,
}: {
  quizId: QuizId;
  onToast: (title: string, description: string, variant?: "default" | "destructive") => void;
}) {
  const { data, isLoading, error } = useQuizQuestions(quizId);
  const meta = quizMeta[quizId];

  const questions = useMemo(() => {
    const list = (data ?? []).slice();
    list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    return list;
  }, [data]);

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, Choice>>({});
  const [done, setDone] = useState(false);
  const [sweetMessage, setSweetMessage] = useState<{ show: boolean; type: "hug" | "kiss"; message: string }>({
    show: false,
    type: "hug",
    message: "",
  });

  const current = questions[index];

  function reset() {
    setIndex(0);
    setAnswers({});
    setDone(false);
  }

  function choose(choice: Choice) {
    if (!current) return;
    const isNewAnswer = !answers[current.id];
    setAnswers((prev) => ({ ...prev, [current.id]: choice }));

    if (isNewAnswer) {
      const type = Math.random() > 0.5 ? "hug" : "kiss";
      const message = SWEET_MESSAGES[Math.floor(Math.random() * SWEET_MESSAGES.length)];
      setSweetMessage({ show: true, type, message });
      setTimeout(() => setSweetMessage((prev) => ({ ...prev, show: false })), 2500);
    }
  }

  function next() {
    if (!current) return;
    if (!answers[current.id]) {
      onToast("Pick an option", "Choose one answer to continue.", "destructive");
      return;
    }
    if (index >= questions.length - 1) setDone(true);
    else setIndex((i) => i + 1);
  }

  function prev() {
    setIndex((i) => Math.max(0, i - 1));
  }

  const correctCount = useMemo(() => {
    return questions.reduce((acc, q) => {
      const a = answers[q.id];
      if (!a) return acc;
      if (q.correctOption === "ANY") return acc + 1;
      return acc + (a === (q.correctOption as Choice) ? 1 : 0);
    }, 0);
  }, [questions, answers]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]" data-testid={`quiz-${quizId}`}>
      <SweetMessage {...sweetMessage} />
      <div className="rounded-3xl border border-border/70 bg-gradient-to-br from-secondary/70 via-card/60 to-card/60 p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="grid h-10 w-10 place-items-center rounded-2xl border border-border/70 bg-card/70 shadow-sm">
                <ClipboardList className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="font-display text-xl">{meta.title}</div>
                <div className="text-xs text-muted-foreground">{meta.description}</div>
              </div>
            </div>
          </div>

          <Button
            data-testid={`quiz-reset-${quizId}`}
            variant="outline"
            onClick={reset}
            className="h-10 rounded-2xl border-border/70 bg-card/60 shadow-sm hover:bg-[hsl(var(--primary)_/_0.08)]"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset
          </Button>
        </div>

        {isLoading ? (
          <div className="mt-6 text-sm text-muted-foreground" data-testid={`quiz-loading-${quizId}`}>
            Loading questions...
          </div>
        ) : error ? (
          <div className="mt-6 text-sm text-destructive" data-testid={`quiz-error-${quizId}`}>
            {(error as any)?.message ?? "Failed to load quiz"}
          </div>
        ) : questions.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              testId={`quiz-empty-${quizId}`}
              icon={<HelpCircle className="h-6 w-6 text-primary" />}
              title="No questions yet"
              description="Add quiz questions in the backend or seed them, then refresh."
            />
          </div>
        ) : done ? (
          <div className="mt-6" data-testid={`quiz-results-${quizId}`}>
            <div className="rounded-3xl border border-primary/20 bg-[hsl(var(--primary)_/_0.08)] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-display text-2xl">Results</div>
                  <div className="mt-2 text-sm text-muted-foreground">
                    You got{" "}
                    <span className="font-semibold text-foreground">
                      {correctCount}
                    </span>{" "}
                    out of{" "}
                    <span className="font-semibold text-foreground">
                      {questions.length}
                    </span>{" "}
                    correct.
                  </div>
                </div>
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/15">
                  <CheckCircle2 className="h-6 w-6 text-primary" />
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {questions.map((q, i) => {
                const a = answers[q.id];
                const correct = q.correctOption as Choice;
                const ok = a === correct;

                const options: Record<Choice, string> = {
                  A: q.optionA,
                  B: q.optionB,
                  C: q.optionC,
                  D: q.optionD,
                };

                return (
                  <div
                    key={q.id}
                    className="rounded-3xl border border-border/70 bg-card/60 p-5 shadow-sm"
                    data-testid={`quiz-result-${quizId}-${q.id}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-muted-foreground">
                          Question {i + 1}
                        </div>
                        <div className="mt-2 font-display text-lg leading-tight">
                          {q.prompt}
                        </div>
                      </div>
                      <div
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-semibold",
                          ok || q.correctOption === "ANY"
                            ? "border border-primary/20 bg-primary/10 text-primary"
                            : "border border-destructive/20 bg-destructive/10 text-destructive",
                        )}
                      >
                        {q.correctOption === "ANY" ? "Expressed" : ok ? "Correct" : "Not quite"}
                      </div>
                    </div>

                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {(Object.keys(options) as Choice[]).map((k) => {
                        const isChosen = a === k;
                        const isCorrect = correct === k;
                        return (
                          <div
                            key={k}
                            className={cn(
                              "rounded-2xl border px-4 py-3 text-sm",
                              isCorrect || (q.correctOption === "ANY" && isChosen)
                                ? "border-primary/25 bg-primary/10"
                                : "border-border/70 bg-card/50",
                              isChosen ? "ring-2 ring-ring/30" : "",
                            )}
                          >
                            <div className="text-xs font-semibold text-muted-foreground">
                              Option {k}
                            </div>
                            <div className="mt-1 font-medium text-foreground">
                              {options[k]}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-4 rounded-2xl border border-border/70 bg-secondary/30 p-4 text-sm text-muted-foreground">
                      <div className="text-xs font-semibold text-muted-foreground">
                        Explanation
                      </div>
                      <div className="mt-2 whitespace-pre-wrap">{q.explanation}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mt-6" data-testid={`quiz-question-${quizId}`}>
            <div className="flex items-center justify-between gap-3">
              <div className="text-xs font-semibold text-muted-foreground">
                Question {index + 1} of {questions.length}
              </div>
              <div className="rounded-full border border-border/70 bg-card/60 px-3 py-1 text-xs font-semibold text-muted-foreground">
                Correct so far{" "}
                <span className="ml-2 font-display text-sm text-foreground">
                  {correctCount}
                </span>
              </div>
            </div>

            <div className="mt-3 font-display text-2xl leading-tight">{current.prompt}</div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {(
                [
                  ["A", current.optionA],
                  ["B", current.optionB],
                  ["C", current.optionC],
                  ["D", current.optionD],
                ] as [Choice, string][]
              ).map(([key, label]) => {
                const active = answers[current.id] === key;
                return (
                  <button
                    key={key}
                    data-testid={`quiz-choice-${quizId}-${key}`}
                    onClick={() => choose(key)}
                    className={cn(
                      "rounded-3xl border p-4 text-left shadow-sm transition-all duration-200",
                      "hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-4 focus-visible:ring-ring/20",
                      active
                        ? "border-primary/25 bg-[hsl(var(--primary)_/_0.10)]"
                        : "border-border/70 bg-card/60",
                    )}
                  >
                    <div className="text-xs font-semibold text-muted-foreground">
                      Option {key}
                    </div>
                    <div className="mt-1 font-medium text-foreground">{label}</div>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
              <Button
                data-testid={`quiz-prev-${quizId}`}
                variant="outline"
                onClick={prev}
                disabled={index === 0}
                className="h-12 rounded-2xl border-border/70 bg-card/60 shadow-sm hover:bg-[hsl(var(--primary)_/_0.08)] disabled:opacity-50"
              >
                Back
              </Button>

              <Button
                data-testid={`quiz-next-${quizId}`}
                onClick={next}
                className="h-12 rounded-2xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25"
              >
                {index === questions.length - 1 ? "Finish" : "Next"}
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-5">
        <div className="rounded-3xl border border-border/70 bg-card/60 p-5 shadow-sm">
          <div className="font-display text-lg">How it works</div>
          <div className="mt-2 text-sm text-muted-foreground">
            Each question has one correct option and an explanation. Your answers are kept in
            this page only.
          </div>

          <div className="mt-4 rounded-2xl border border-border/70 bg-card/50 p-4 text-sm text-muted-foreground">
            Tip: If there are no questions yet, seed them in the database and refresh.
          </div>
        </div>

        <div className="rounded-3xl border border-border/70 bg-gradient-to-br from-secondary/60 via-card/50 to-card/50 p-5 shadow-sm">
          <div className="font-display text-lg">Progress</div>
          <div className="mt-2 grid gap-2">
            <div className="flex items-center justify-between rounded-2xl border border-border/70 bg-card/50 px-4 py-3">
              <div className="text-sm font-semibold">Answered</div>
              <div className="font-display text-lg" data-testid={`quiz-answered-${quizId}`}>
                {Object.keys(answers).length}/{questions.length}
              </div>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-border/70 bg-card/50 px-4 py-3">
              <div className="text-sm font-semibold">Correct</div>
              <div className="font-display text-lg">{correctCount}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
