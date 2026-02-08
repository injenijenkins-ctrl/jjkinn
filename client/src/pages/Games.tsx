import { useEffect, useMemo, useRef, useState } from "react";
import Seo from "@/components/Seo";
import SectionHeading from "@/components/SectionHeading";
import EmptyState from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCreateScore, useScores } from "@/hooks/use-scores";
import { useToast } from "@/hooks/use-toast";
import { Gamepad2, Heart, Trophy, RotateCcw, MousePointerClick } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

type MatchCard = {
  id: string;
  value: string;
  face: "A" | "B" | "C" | "D";
};

const GAME_MATCH = "memory-match";
const GAME_CATCH = "catch-the-hearts";
const GAME_ARCHER = "cupids-archer";
const GAME_BUBBLE = "heart-bubble-pop";

function makeDeck(): MatchCard[] {
  const values = ["rose", "cocoa", "letter", "starlight", "blush", "promise", "lullaby", "waltz"];
  const pairs = values.flatMap((v, idx) => [
    { id: `${idx}-a`, value: v, face: "A" as const },
    { id: `${idx}-b`, value: v, face: "B" as const },
  ]);
  // shuffle
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
  }
  return pairs;
}

export default function Games() {
  const { toast } = useToast();

  return (
    <>
      <Seo
        title="Games"
        description="Cute mini games with scoreboards."
        path="/games"
      />

      <div className="space-y-7">
        <SectionHeading
          eyebrow="Playful, not competitive"
          title="Gloria Neema's Game Room"
          description="Six tiny games for Gloria Neema. Each one can post a score to the leaderboard."
          testId="games-heading"
        />

        <Tabs defaultValue="match" className="w-full" data-testid="games-tabs">
          <TabsList className="grid w-full grid-cols-3 md:grid-cols-6 rounded-2xl bg-card/60 p-1 shadow-sm h-auto">
            <TabsTrigger
              data-testid="tab-match"
              value="match"
              className="rounded-xl data-[state=active]:bg-[hsl(var(--primary)_/_0.14)] py-2"
            >
              Match
            </TabsTrigger>
            <TabsTrigger
              data-testid="tab-catch"
              value="catch"
              className="rounded-xl data-[state=active]:bg-[hsl(var(--primary)_/_0.14)] py-2"
            >
              Catcher
            </TabsTrigger>
            <TabsTrigger
              data-testid="tab-archer"
              value="archer"
              className="rounded-xl data-[state=active]:bg-[hsl(var(--primary)_/_0.14)] py-2"
            >
              Archer
            </TabsTrigger>
            <TabsTrigger
              data-testid="tab-bubble"
              value="bubble"
              className="rounded-xl data-[state=active]:bg-[hsl(var(--primary)_/_0.14)] py-2"
            >
              Pop
            </TabsTrigger>
            <TabsTrigger
              data-testid="tab-flappy"
              value="flappy"
              className="rounded-xl data-[state=active]:bg-[hsl(var(--primary)_/_0.14)] py-2"
            >
              Flappy
            </TabsTrigger>
            <TabsTrigger
              data-testid="tab-clicker"
              value="clicker"
              className="rounded-xl data-[state=active]:bg-[hsl(var(--primary)_/_0.14)] py-2"
            >
              Clicker
            </TabsTrigger>
          </TabsList>

          <TabsContent value="match" className="mt-5">
            <MemoryMatchGame
              onToast={(t, d, v) => toast({ title: t, description: d, variant: v as any })}
            />
          </TabsContent>

          <TabsContent value="catch" className="mt-5">
            <CatchHeartsGame
              onToast={(t, d, v) => toast({ title: t, description: d, variant: v as any })}
            />
          </TabsContent>

          <TabsContent value="archer" className="mt-5">
            <CupidArcherGame
              onToast={(t, d, v) => toast({ title: t, description: d, variant: v as any })}
            />
          </TabsContent>

          <TabsContent value="bubble" className="mt-5">
            <HeartPopGame
              onToast={(t, d, v) => toast({ title: t, description: d, variant: v as any })}
            />
          </TabsContent>

          <TabsContent value="flappy" className="mt-5">
            <FlappyHeartGame
              onToast={(t, d, v) => toast({ title: t, description: d, variant: v as any })}
            />
          </TabsContent>

          <TabsContent value="clicker" className="mt-5">
            <LoveClickerGame
              onToast={(t, d, v) => toast({ title: t, description: d, variant: v as any })}
            />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}

const GAME_FLAPPY = "flappy-heart";
const GAME_CLICKER = "love-clicker";

function HeartPopGame({
  onToast,
}: {
  onToast: (title: string, description: string, variant?: "default" | "destructive") => void;
}) {
  const [playerName, setPlayerName] = useState("");
  const [playing, setPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25);
  const [score, setScore] = useState(0);
  const [bubbles, setBubbles] = useState<{ id: string; x: number; y: number; size: number }[]>([]);
  const createScore = useCreateScore();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setPlaying(false);
          setBubbles([]);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    timerRef.current = interval;
    return () => clearInterval(interval);
  }, [playing]);

  useEffect(() => {
    if (!playing) return;
    const spawn = setInterval(() => {
      setBubbles((prev) => [
        ...prev,
        {
          id: Math.random().toString(),
          x: Math.random() * 80 + 10,
          y: Math.random() * 80 + 10,
          size: Math.random() * 20 + 30,
        },
      ].slice(-15));
    }, 600);
    return () => clearInterval(spawn);
  }, [playing]);

  function start() {
    setScore(0);
    setTimeLeft(25);
    setBubbles([]);
    setPlaying(true);
  }

  function pop(id: string) {
    if (!playing) return;
    setBubbles((prev) => prev.filter((b) => b.id !== id));
    setScore((s) => s + 15);
  }

  async function submitScore() {
    if (playing) return;
    if (!playerName.trim()) {
      onToast("Name required", "Enter a name for the leaderboard.", "destructive");
      return;
    }
    try {
      await createScore.mutateAsync({ gameId: GAME_BUBBLE, playerName: playerName.trim(), score });
      onToast("Score submitted", "Saved to the leaderboard.");
    } catch (e: any) {
      onToast("Could not submit", e?.message ?? "Something went wrong", "destructive");
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]" data-testid="heart-pop">
      <div className="rounded-3xl border border-border/70 bg-gradient-to-br from-secondary/70 via-card/60 to-card/60 p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <div className="grid h-10 w-10 place-items-center rounded-2xl border border-border/70 bg-card/70 shadow-sm">
                <MousePointerClick className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="font-display text-xl">Heart Pop</div>
                <div className="text-xs text-muted-foreground">Pop the bubbles before they vanish!</div>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <div className="rounded-2xl border border-border/70 bg-card/60 px-4 py-2 text-xs font-semibold text-muted-foreground">
              Time <span className="ml-2 font-display text-base text-foreground">{timeLeft}s</span>
            </div>
            <Button onClick={start} disabled={playing} className="h-10 rounded-2xl bg-primary">
              {playing ? "Playing..." : "Start"}
            </Button>
          </div>
        </div>
        <div className="mt-5 relative h-[400px] overflow-hidden rounded-3xl border border-border/70 bg-card/50 shadow-sm">
          {bubbles.map((b) => (
            <motion.button
              key={b.id}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              onClick={() => pop(b.id)}
              className="absolute bg-primary/20 border border-primary/40 rounded-full flex items-center justify-center shadow-inner"
              style={{ left: `${b.x}%`, top: `${b.y}%`, width: b.size, height: b.size, transform: 'translate(-50%, -50%)' }}
            >
              <Heart className="h-1/2 w-1/2 text-primary" fill="currentColor" />
            </motion.button>
          ))}
          {!playing && timeLeft === 0 && (
            <div className="absolute inset-0 grid place-items-center bg-card/80 backdrop-blur-sm">
              <div className="text-center">
                <div className="font-display text-3xl">Game Over!</div>
                <div className="text-xl mt-2 text-primary font-bold">Score: {score}</div>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="grid gap-5">
        <div className="rounded-3xl border border-border/70 bg-card/60 p-5 shadow-sm">
          <Label>Player name</Label>
          <Input value={playerName} onChange={(e) => setPlayerName(e.target.value)} placeholder="Your name" className="mt-2 h-12 rounded-2xl" />
          <Button onClick={submitScore} disabled={playing || createScore.isPending} className="mt-4 w-full h-12 rounded-2xl bg-primary">Submit Score</Button>
        </div>
        <Leaderboard gameId={GAME_BUBBLE} />
      </div>
    </div>
  );
}

function FlappyHeartGame({
  onToast,
}: {
  onToast: (title: string, description: string, variant?: "default" | "destructive") => void;
}) {
  const [playerName, setPlayerName] = useState("");
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [y, setY] = useState(200);
  const [velocity, setVelocity] = useState(0);
  const [pipes, setPipes] = useState<{ x: number; hole: number; id: string }[]>([]);
  const createScore = useCreateScore();
  const rafRef = useRef<number | null>(null);

  const flap = () => {
    if (!playing) {
      start();
      return;
    }
    setVelocity(-8);
  };

  const start = () => {
    setY(200);
    setVelocity(0);
    setScore(0);
    setPipes([{ x: 500, hole: 150, id: '1' }]);
    setPlaying(true);
  };

  useEffect(() => {
    if (!playing) return;

    const tick = () => {
      setY((currY) => {
        const nextY = currY + velocity;
        if (nextY < 0 || nextY > 380) {
          setPlaying(false);
          return currY;
        }
        return nextY;
      });
      setVelocity((v) => v + 0.4);

      setPipes((currPipes) => {
        const next = currPipes
          .map((p) => ({ ...p, x: p.x - 3 }))
          .filter((p) => p.x > -100);

        if (next.length === 0 || next[next.length - 1].x < 250) {
          next.push({
            x: 500,
            hole: Math.random() * 200 + 100,
            id: Math.random().toString(),
          });
        }
        return next;
      });

      // Collision detection (rough)
      setPipes((currPipes) => {
        for (const p of currPipes) {
          if (p.x > 30 && p.x < 80) {
            if (y < p.hole - 60 || y > p.hole + 60) {
              setPlaying(false);
            }
          }
          if (p.x > 0 && p.x <= 3) {
             setScore(s => s + 1);
          }
        }
        return currPipes;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, velocity, y]);

  async function submitScore() {
    if (playing) return;
    if (!playerName.trim()) {
      onToast("Name required", "Enter a name.", "destructive");
      return;
    }
    try {
      await createScore.mutateAsync({ gameId: GAME_FLAPPY, playerName: playerName.trim(), score });
      onToast("Score submitted", "Saved!");
    } catch (e: any) {
      onToast("Error", e?.message, "destructive");
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]" data-testid="flappy-heart">
      <div className="rounded-3xl border border-border/70 bg-gradient-to-br from-secondary/70 via-card/60 to-card/60 p-5 shadow-sm">
        <div className="flex justify-between items-center mb-5">
           <div className="font-display text-xl">Flappy Heart</div>
           <div className="font-display text-2xl text-primary">Score: {score}</div>
           <Button onClick={start} disabled={playing} className="h-10 rounded-2xl">Start</Button>
        </div>
        <div 
          onClick={flap}
          className="relative h-[400px] bg-card/50 rounded-3xl border border-border/70 overflow-hidden cursor-pointer select-none"
        >
          <motion.div 
            animate={{ y }}
            className="absolute left-[50px] w-10 h-10 bg-primary rounded-full grid place-items-center shadow-lg"
          >
            <Heart className="text-white h-6 w-6" fill="currentColor" />
          </motion.div>
          {pipes.map(p => (
            <div key={p.id}>
              <div className="absolute bg-primary/20 w-[60px] rounded-b-2xl border-x border-b border-primary/30" style={{ left: p.x, top: 0, height: p.hole - 70 }} />
              <div className="absolute bg-primary/20 w-[60px] rounded-t-2xl border-x border-t border-primary/30" style={{ left: p.x, top: p.hole + 70, bottom: 0 }} />
            </div>
          ))}
          {!playing && (
            <div className="absolute inset-0 grid place-items-center bg-card/40">
              <div className="text-center font-display text-2xl">Click to Flap!</div>
            </div>
          )}
        </div>
      </div>
      <div className="grid gap-5">
        <div className="rounded-3xl border border-border/70 bg-card/60 p-5 shadow-sm">
          <Label>Player name</Label>
          <Input value={playerName} onChange={(e) => setPlayerName(e.target.value)} placeholder="Your name" className="mt-2 h-12 rounded-2xl" />
          <Button onClick={submitScore} disabled={playing || createScore.isPending} className="mt-4 w-full h-12 rounded-2xl bg-primary">Submit Score</Button>
        </div>
        <Leaderboard gameId={GAME_FLAPPY} />
      </div>
    </div>
  );
}

function LoveClickerGame({
  onToast,
}: {
  onToast: (title: string, description: string, variant?: "default" | "destructive") => void;
}) {
  const [playerName, setPlayerName] = useState("");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [playing, setPlaying] = useState(false);
  const createScore = useCreateScore();

  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          setPlaying(false);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [playing]);

  const click = () => {
    if (!playing) return;
    setScore(s => s + 1);
  };

  const start = () => {
    setScore(0);
    setTimeLeft(15);
    setPlaying(true);
  };

  async function submitScore() {
    if (playing) return;
    if (!playerName.trim()) {
      onToast("Name required", "Enter a name.", "destructive");
      return;
    }
    try {
      await createScore.mutateAsync({ gameId: GAME_CLICKER, playerName: playerName.trim(), score });
      onToast("Score submitted", "Saved!");
    } catch (e: any) {
      onToast("Error", e?.message, "destructive");
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]" data-testid="love-clicker">
      <div className="rounded-3xl border border-border/70 bg-gradient-to-br from-secondary/70 via-card/60 to-card/60 p-10 shadow-sm text-center">
        <div className="font-display text-2xl mb-2">Love Clicker</div>
        <div className="text-muted-foreground mb-8 text-sm">How many hearts can you click in 15 seconds?</div>
        
        <div className="flex justify-center gap-10 mb-10">
           <div>
             <div className="text-xs uppercase tracking-widest text-muted-foreground">Time</div>
             <div className="text-4xl font-display">{timeLeft}s</div>
           </div>
           <div>
             <div className="text-xs uppercase tracking-widest text-muted-foreground">Clicks</div>
             <div className="text-4xl font-display text-primary">{score}</div>
           </div>
        </div>

        <div className="flex justify-center">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={playing ? click : start}
            className={cn(
              "h-48 w-48 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300",
              playing ? "bg-primary text-white" : "bg-card border-4 border-primary text-primary"
            )}
          >
            {playing ? (
              <Heart className="h-24 w-24" fill="currentColor" />
            ) : (
              <div className="font-display text-2xl">Start!</div>
            )}
          </motion.button>
        </div>
      </div>
      <div className="grid gap-5">
        <div className="rounded-3xl border border-border/70 bg-card/60 p-5 shadow-sm">
          <Label>Player name</Label>
          <Input value={playerName} onChange={(e) => setPlayerName(e.target.value)} placeholder="Your name" className="mt-2 h-12 rounded-2xl" />
          <Button onClick={submitScore} disabled={playing || createScore.isPending} className="mt-4 w-full h-12 rounded-2xl bg-primary">Submit Score</Button>
        </div>
        <Leaderboard gameId={GAME_CLICKER} />
      </div>
    </div>
  );
}
function Leaderboard({ gameId }: { gameId: string }) {
  const { data, isLoading, error } = useScores(gameId);

  const top = useMemo(() => {
    const items = (data ?? []).slice();
    items.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
    return items.slice(0, 10);
  }, [data]);

  return (
    <div className="rounded-3xl border border-border/70 bg-card/60 p-5 shadow-sm" data-testid={`leaderboard-${gameId}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-2xl border border-border/70 bg-card/70 shadow-sm">
            <Trophy className="h-5 w-5 text-primary" />
          </div>
          <div>
            <div className="font-display text-lg">Leaderboard</div>
            <div className="text-xs text-muted-foreground">Top scores</div>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="mt-4 text-sm text-muted-foreground" data-testid={`leaderboard-loading-${gameId}`}>
          Loading scores...
        </div>
      ) : error ? (
        <div className="mt-4 text-sm text-destructive" data-testid={`leaderboard-error-${gameId}`}>
          {(error as any)?.message ?? "Failed to load scores"}
        </div>
      ) : top.length === 0 ? (
        <div className="mt-4 text-sm text-muted-foreground" data-testid={`leaderboard-empty-${gameId}`}>
          No scores yet. Be the first.
        </div>
      ) : (
        <div className="mt-4 space-y-2">
          {top.map((s, idx) => (
            <div
              key={s.id}
              className="flex items-center justify-between rounded-2xl border border-border/70 bg-card/50 px-4 py-3"
              data-testid={`score-row-${gameId}-${s.id}`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="grid h-8 w-8 place-items-center rounded-xl bg-[hsl(var(--primary)_/_0.12)] text-xs font-bold text-primary">
                  {idx + 1}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{s.playerName}</div>
                  <div className="text-xs text-muted-foreground">{s.gameId}</div>
                </div>
              </div>
              <div className="font-display text-lg">{s.score}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MemoryMatchGame({
  onToast,
}: {
  onToast: (title: string, description: string, variant?: "default" | "destructive") => void;
}) {
  const [playerName, setPlayerName] = useState("");
  const [deck, setDeck] = useState<MatchCard[]>(() => makeDeck());
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<Set<string>>(() => new Set());
  const [moves, setMoves] = useState(0);
  const [startAt, setStartAt] = useState<number | null>(null);
  const [doneAt, setDoneAt] = useState<number | null>(null);

  const createScore = useCreateScore();

  const timeSeconds = useMemo(() => {
    if (!startAt) return 0;
    const end = doneAt ?? Date.now();
    return Math.max(0, Math.round((end - startAt) / 1000));
  }, [startAt, doneAt]);

  const score = useMemo(() => {
    // Higher is better: reward quick + fewer moves.
    const base = matched.size === deck.length ? 1000 : 0;
    const timePenalty = timeSeconds * 8;
    const movePenalty = moves * 12;
    return Math.max(0, base - timePenalty - movePenalty);
  }, [deck.length, matched.size, moves, timeSeconds]);

  useEffect(() => {
    if (startAt && matched.size === deck.length && !doneAt) {
      setDoneAt(Date.now());
    }
  }, [startAt, matched.size, deck.length, doneAt]);

  function reset() {
    setDeck(makeDeck());
    setFlipped([]);
    setMatched(new Set());
    setMoves(0);
    setStartAt(null);
    setDoneAt(null);
  }

  async function submitScore() {
    if (!doneAt) {
      onToast("Finish the game first", "Match all pairs to submit a score.", "destructive");
      return;
    }
    if (!playerName.trim()) {
      onToast("Name required", "Enter a name for the leaderboard.", "destructive");
      return;
    }
    try {
      await createScore.mutateAsync({
        gameId: GAME_MATCH,
        playerName: playerName.trim(),
        score,
      });
      onToast("Score submitted", "You are on the board now.");
    } catch (e: any) {
      onToast("Could not submit", e?.message ?? "Something went wrong", "destructive");
    }
  }

  function flipCard(id: string) {
    if (matched.has(id)) return;
    if (flipped.includes(id)) return;
    if (flipped.length === 2) return;

    if (!startAt) setStartAt(Date.now());

    const next = [...flipped, id];
    setFlipped(next);

    if (next.length === 2) {
      setMoves((m) => m + 1);
      const a = deck.find((c) => c.id === next[0]);
      const b = deck.find((c) => c.id === next[1]);
      if (a && b && a.value === b.value) {
        setMatched((prev) => new Set([...Array.from(prev), a.id, b.id]));
        setTimeout(() => setFlipped([]), 420);
      } else {
        setTimeout(() => setFlipped([]), 740);
      }
    }
  }

  const finished = matched.size === deck.length;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]" data-testid="memory-match">
      <div className="rounded-3xl border border-border/70 bg-gradient-to-br from-secondary/70 via-card/60 to-card/60 p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <div className="grid h-10 w-10 place-items-center rounded-2xl border border-border/70 bg-card/70 shadow-sm">
                <Gamepad2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="font-display text-xl">Memory Match</div>
                <div className="text-xs text-muted-foreground">
                  Match pairs. Fewer moves is sweeter.
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="rounded-2xl border border-border/70 bg-card/60 px-4 py-2 text-xs font-semibold text-muted-foreground">
              Moves <span className="ml-2 font-display text-base text-foreground">{moves}</span>
            </div>
            <div className="rounded-2xl border border-border/70 bg-card/60 px-4 py-2 text-xs font-semibold text-muted-foreground">
              Time{" "}
              <span className="ml-2 font-display text-base text-foreground" data-testid="match-time">
                {timeSeconds}s
              </span>
            </div>
            <Button
              data-testid="match-reset"
              variant="outline"
              onClick={reset}
              className="h-10 rounded-2xl border-border/70 bg-card/60 shadow-sm hover:bg-[hsl(var(--primary)_/_0.08)]"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset
            </Button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-4">
          {deck.map((c) => {
            const isUp = flipped.includes(c.id) || matched.has(c.id);
            const isMatched = matched.has(c.id);

            return (
              <button
                key={c.id}
                data-testid={`match-card-${c.id}`}
                onClick={() => flipCard(c.id)}
                className={cn(
                  "relative aspect-square w-full rounded-2xl border border-border/70 bg-card/70 shadow-sm",
                  "transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-4 focus-visible:ring-ring/20",
                  isMatched ? "opacity-90" : "",
                )}
              >
                <motion.div
                  className="absolute inset-0 grid place-items-center"
                  animate={{ rotateY: isUp ? 180 : 0 }}
                  transition={{ duration: 0.35 }}
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <div
                    className="absolute inset-0 grid place-items-center rounded-2xl bg-gradient-to-br from-primary/18 via-card/70 to-card/70"
                    style={{ backfaceVisibility: "hidden" as any }}
                  >
                    <Heart className="h-5 w-5 text-primary" />
                  </div>

                  <div
                    className="absolute inset-0 grid place-items-center rounded-2xl bg-gradient-to-br from-secondary/80 via-card/70 to-card/70"
                    style={{ transform: "rotateY(180deg)", backfaceVisibility: "hidden" as any }}
                  >
                    <div className="font-display text-sm text-foreground">{c.value}</div>
                  </div>
                </motion.div>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-muted-foreground">
            Score{" "}
            <span className="font-display text-xl text-foreground" data-testid="match-score">
              {score}
            </span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3 py-1 text-xs font-semibold text-muted-foreground">
            <MousePointerClick className="h-3.5 w-3.5 text-primary" />
            Tap two cards at a time
          </div>
        </div>

        {finished ? (
          <div
            className="mt-5 rounded-3xl border border-primary/20 bg-[hsl(var(--primary)_/_0.08)] p-4"
            data-testid="match-finished"
          >
            <div className="font-display text-lg">You matched everything.</div>
            <div className="mt-1 text-sm text-muted-foreground">
              Submit your score if you want to keep it.
            </div>
          </div>
        ) : null}
      </div>

      <div className="grid gap-5">
        <div className="rounded-3xl border border-border/70 bg-card/60 p-5 shadow-sm">
          <div className="font-display text-lg">Submit score</div>
          <div className="mt-1 text-sm text-muted-foreground">
            Add your name and send it to the leaderboard.
          </div>

          <div className="mt-4 grid gap-2">
            <Label htmlFor="match-name">Player name</Label>
            <Input
              id="match-name"
              data-testid="match-player"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Your name"
              className="h-12 rounded-2xl border-2 border-border/70 bg-card/60 focus:border-primary focus:ring-4 focus:ring-ring/20"
            />
          </div>

          <Button
            data-testid="match-submit"
            onClick={submitScore}
            disabled={createScore.isPending}
            className="mt-4 h-12 w-full rounded-2xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25"
          >
            {createScore.isPending ? "Submitting..." : "Submit score"}
          </Button>
        </div>

        <Leaderboard gameId={GAME_MATCH} />
      </div>
    </div>
  );
}

function CatchHeartsGame({
  onToast,
}: {
  onToast: (title: string, description: string, variant?: "default" | "destructive") => void;
}) {
  const [playerName, setPlayerName] = useState("");
  const [playing, setPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(20);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [hearts, setHearts] = useState<{ id: string; x: number; y: number; born: number }[]>([]);
  const createScore = useCreateScore();
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) return;

    const start = Date.now();
    const duration = 20000;

    const tick = () => {
      const now = Date.now();
      const elapsed = now - start;
      const left = Math.max(0, Math.ceil((duration - elapsed) / 1000));
      setTimeLeft(left);

      // spawn hearts
      if (Math.random() < 0.18) {
        setHearts((prev) => [
          ...prev,
          {
            id: `${now}-${Math.random().toString(16).slice(2)}`,
            x: Math.random() * 88 + 6,
            y: Math.random() * 70 + 10,
            born: now,
          },
        ].slice(-14));
      }

      // expire hearts
      setHearts((prev) => prev.filter((h) => now - h.born < 1600));

      if (elapsed >= duration) {
        setPlaying(false);
        setHearts([]);
        setCombo(0);
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [playing]);

  function start() {
    setScore(0);
    setCombo(0);
    setTimeLeft(20);
    setHearts([]);
    setPlaying(true);
  }

  function clickHeart(id: string) {
    if (!playing) return;
    setHearts((prev) => prev.filter((h) => h.id !== id));
    setCombo((c) => Math.min(12, c + 1));
    setScore((s) => s + 10 + combo * 2);
  }

  async function submitScore() {
    if (playing) {
      onToast("Wait", "Finish the round first.", "destructive");
      return;
    }
    if (!playerName.trim()) {
      onToast("Name required", "Enter a name for the leaderboard.", "destructive");
      return;
    }
    try {
      await createScore.mutateAsync({
        gameId: GAME_CATCH,
        playerName: playerName.trim(),
        score,
      });
      onToast("Score submitted", "Saved to the leaderboard.");
    } catch (e: any) {
      onToast("Could not submit", e?.message ?? "Something went wrong", "destructive");
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]" data-testid="catch-hearts">
      <div className="rounded-3xl border border-border/70 bg-gradient-to-br from-secondary/70 via-card/60 to-card/60 p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <div className="grid h-10 w-10 place-items-center rounded-2xl border border-border/70 bg-card/70 shadow-sm">
                <Heart className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="font-display text-xl">Catch the Hearts</div>
                <div className="text-xs text-muted-foreground">
                  Click hearts fast. Combos boost points.
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="rounded-2xl border border-border/70 bg-card/60 px-4 py-2 text-xs font-semibold text-muted-foreground">
              Time{" "}
              <span className="ml-2 font-display text-base text-foreground" data-testid="catch-time">
                {timeLeft}s
              </span>
            </div>
            <div className="rounded-2xl border border-border/70 bg-card/60 px-4 py-2 text-xs font-semibold text-muted-foreground">
              Combo{" "}
              <span className="ml-2 font-display text-base text-foreground" data-testid="catch-combo">
                {combo}
              </span>
            </div>
            <Button
              data-testid="catch-start"
              onClick={start}
              disabled={playing}
              className="h-10 rounded-2xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 disabled:opacity-60"
            >
              {playing ? "Playing..." : "Start"}
            </Button>
          </div>
        </div>

        <div className="mt-5">
          <div
            className={cn(
              "relative h-[360px] overflow-hidden rounded-3xl border border-border/70 bg-card/50 shadow-sm",
              "select-none",
            )}
            data-testid="catch-stage"
          >
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute left-[-30px] top-[-30px] h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
              <div className="absolute bottom-[-40px] right-[-40px] h-56 w-56 rounded-full bg-accent/10 blur-3xl" />
            </div>

            {!playing ? (
              <div className="absolute inset-0 grid place-items-center p-8 text-center">
                <div className="max-w-sm">
                  <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-border/70 bg-card/70 shadow-sm">
                    <MousePointerClick className="h-6 w-6 text-primary" />
                  </div>
                  <div className="mt-3 font-display text-xl">Ready when you are</div>
                  <div className="mt-2 text-sm text-muted-foreground">
                    Press Start, then click as many hearts as you can in 20 seconds.
                  </div>
                </div>
              </div>
            ) : null}

            {hearts.map((h) => (
              <motion.button
                key={h.id}
                data-testid={`catch-heart-${h.id}`}
                onClick={() => clickHeart(h.id)}
                initial={{ opacity: 0, scale: 0.6, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="
                  absolute grid h-12 w-12 place-items-center rounded-2xl
                  bg-gradient-to-br from-primary to-accent
                  shadow-lg shadow-primary/20
                  hover:shadow-xl hover:shadow-primary/25
                  focus:outline-none focus-visible:ring-4 focus-visible:ring-ring/20
                "
                style={{ left: `${h.x}%`, top: `${h.y}%`, transform: "translate(-50%, -50%)" }}
              >
                <Heart className="h-5 w-5 text-primary-foreground" />
              </motion.button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-muted-foreground">
              Score{" "}
              <span className="font-display text-xl text-foreground" data-testid="catch-score">
                {score}
              </span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3 py-1 text-xs font-semibold text-muted-foreground">
              <Heart className="h-3.5 w-3.5 text-primary" />
              Aim for streaks
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5">
        <div className="rounded-3xl border border-border/70 bg-card/60 p-5 shadow-sm">
          <div className="font-display text-lg">Submit score</div>
          <div className="mt-1 text-sm text-muted-foreground">Save your best run.</div>

          <div className="mt-4 grid gap-2">
            <Label htmlFor="catch-name">Player name</Label>
            <Input
              id="catch-name"
              data-testid="catch-player"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Your name"
              className="h-12 rounded-2xl border-2 border-border/70 bg-card/60 focus:border-primary focus:ring-4 focus:ring-ring/20"
            />
          </div>

          <Button
            data-testid="catch-submit"
            onClick={submitScore}
            disabled={createScore.isPending}
            className="mt-4 h-12 w-full rounded-2xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25"
          >
            {createScore.isPending ? "Submitting..." : "Submit score"}
          </Button>
        </div>

        <Leaderboard gameId={GAME_CATCH} />
      </div>
    </div>
  );
}

function CupidArcherGame({
  onToast,
}: {
  onToast: (title: string, description: string, variant?: "default" | "destructive") => void;
}) {
  const [playerName, setPlayerName] = useState("");
  const [playing, setPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [score, setScore] = useState(0);
  const [target, setTarget] = useState({ x: 50, y: 50 });
  const [isHit, setIsHit] = useState(false);
  const createScore = useCreateScore();

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPlaying(false);
          clearInterval(timer);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [playing]);

  function spawnTarget() {
    setTarget({
      x: Math.random() * 80 + 10,
      y: Math.random() * 80 + 10,
    });
    setIsHit(false);
  }

  function start() {
    setScore(0);
    setTimeLeft(30);
    spawnTarget();
    setPlaying(true);
  }

  function shoot() {
    if (!playing || isHit) return;
    setIsHit(true);
    setScore((s) => s + 50);
    setTimeout(spawnTarget, 400);
  }

  async function submitScore() {
    if (playing) {
      onToast("Wait", "Finish the round first.", "destructive");
      return;
    }
    if (!playerName.trim()) {
      onToast("Name required", "Enter a name for the leaderboard.", "destructive");
      return;
    }
    try {
      await createScore.mutateAsync({
        gameId: GAME_ARCHER,
        playerName: playerName.trim(),
        score,
      });
      onToast("Score submitted", "Saved to the leaderboard.");
    } catch (e: any) {
      onToast("Could not submit", e?.message ?? "Something went wrong", "destructive");
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]" data-testid="cupids-archer">
      <div className="rounded-3xl border border-border/70 bg-gradient-to-br from-secondary/70 via-card/60 to-card/60 p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <div className="grid h-10 w-10 place-items-center rounded-2xl border border-border/70 bg-card/70 shadow-sm">
                <MousePointerClick className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="font-display text-xl">Cupid's Archer</div>
                <div className="text-xs text-muted-foreground">
                  Tap the heart target to earn points.
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="rounded-2xl border border-border/70 bg-card/60 px-4 py-2 text-xs font-semibold text-muted-foreground">
              Time <span className="ml-2 font-display text-base text-foreground">{timeLeft}s</span>
            </div>
            <Button
              data-testid="archer-start"
              onClick={start}
              disabled={playing}
              className="h-10 rounded-2xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 disabled:opacity-60"
            >
              {playing ? "Playing..." : "Start"}
            </Button>
          </div>
        </div>

        <div className="mt-5">
          <div className="relative h-[360px] overflow-hidden rounded-3xl border border-border/70 bg-card/50 shadow-sm" onClick={() => !isHit && setScore(s => Math.max(0, s - 5))}>
            {playing ? (
              <motion.button
                data-testid="archer-target"
                onClick={(e) => { e.stopPropagation(); shoot(); }}
                initial={{ scale: 0 }}
                animate={{ scale: isHit ? 0 : 1 }}
                className="absolute grid h-16 w-16 place-items-center rounded-full bg-primary text-white shadow-xl"
                style={{ left: `${target.x}%`, top: `${target.y}%`, transform: "translate(-50%, -50%)" }}
              >
                <Heart className={cn("h-8 w-8", isHit && "animate-ping")} />
              </motion.button>
            ) : (
              <div className="absolute inset-0 grid place-items-center p-8 text-center text-muted-foreground">
                Click start to begin your archery practice!
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Score <span className="font-display text-xl text-foreground">{score}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5">
        <div className="rounded-3xl border border-border/70 bg-card/60 p-5 shadow-sm">
          <div className="font-display text-lg">Submit score</div>
          <Input
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Your name"
            className="mt-4 h-12 rounded-2xl"
          />
          <Button onClick={submitScore} className="mt-4 h-12 w-full rounded-2xl bg-primary text-white">
            Submit
          </Button>
        </div>
        <Leaderboard gameId={GAME_ARCHER} />
      </div>
    </div>
  );
}
