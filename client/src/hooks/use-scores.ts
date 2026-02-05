import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { CreateGameScoreRequest, GameScoreResponse } from "@shared/schema";
import { z } from "zod";

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

function buildScoresUrl(gameId?: string) {
  if (!gameId) return api.scores.list.path;
  const params = new URLSearchParams({ gameId });
  return `${api.scores.list.path}?${params.toString()}`;
}

export function useScores(gameId?: string) {
  return useQuery({
    queryKey: [api.scores.list.path, gameId ?? ""],
    queryFn: async () => {
      const url = buildScoresUrl(gameId);
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch scores");
      return parseWithLogging(api.scores.list.responses[200], await res.json(), "scores.list");
    },
  });
}

export function useCreateScore() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateGameScoreRequest) => {
      const validated = api.scores.create.input.parse(data);
      const res = await fetch(api.scores.create.path, {
        method: api.scores.create.method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(validated),
      });
      if (!res.ok) {
        if (res.status === 400) {
          const err = parseWithLogging(
            api.scores.create.responses[400],
            await res.json(),
            "scores.create.400",
          );
          throw new Error(err.message);
        }
        throw new Error("Failed to submit score");
      }
      return parseWithLogging(
        api.scores.create.responses[201],
        await res.json(),
        "scores.create.201",
      ) as GameScoreResponse;
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: [api.scores.list.path, variables.gameId] });
      qc.invalidateQueries({ queryKey: [api.scores.list.path, ""] });
    },
  });
}
