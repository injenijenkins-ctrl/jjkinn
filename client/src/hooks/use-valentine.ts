import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import type { CreateValentineResponseRequest, ValentineResponseResponse } from "@shared/schema";
import { z } from "zod";

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function useValentineResponses() {
  return useQuery({
    queryKey: [api.valentine.list.path],
    queryFn: async () => {
      const res = await fetch(api.valentine.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch valentine responses");
      return parseWithLogging(
        api.valentine.list.responses[200],
        await res.json(),
        "valentine.list",
      );
    },
  });
}

export function useCreateValentineResponse() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateValentineResponseRequest) => {
      const validated = api.valentine.create.input.parse(data);
      const res = await fetch(api.valentine.create.path, {
        method: api.valentine.create.method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(validated),
      });
      if (!res.ok) {
        if (res.status === 400) {
          const err = parseWithLogging(
            api.valentine.create.responses[400],
            await res.json(),
            "valentine.create.400",
          );
          throw new Error(err.message);
        }
        throw new Error("Failed to submit response");
      }
      return parseWithLogging(
        api.valentine.create.responses[201],
        await res.json(),
        "valentine.create.201",
      ) as ValentineResponseResponse;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [api.valentine.list.path] }),
  });
}
