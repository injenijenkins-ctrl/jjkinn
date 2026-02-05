import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type {
  CreateMemoryRequest,
  UpdateMemoryRequest,
  MemoryResponse,
} from "@shared/schema";
import { z } from "zod";

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function useMemories() {
  return useQuery({
    queryKey: [api.memories.list.path],
    queryFn: async () => {
      const res = await fetch(api.memories.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch memories");
      const json = await res.json();
      return parseWithLogging(api.memories.list.responses[200], json, "memories.list");
    },
  });
}

export function useCreateMemory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateMemoryRequest) => {
      const validated = api.memories.create.input.parse(data);
      const res = await fetch(api.memories.create.path, {
        method: api.memories.create.method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(validated),
      });
      if (!res.ok) {
        if (res.status === 400) {
          const err = parseWithLogging(
            api.memories.create.responses[400],
            await res.json(),
            "memories.create.400",
          );
          throw new Error(err.message);
        }
        throw new Error("Failed to create memory");
      }
      return parseWithLogging(
        api.memories.create.responses[201],
        await res.json(),
        "memories.create.201",
      ) as MemoryResponse;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [api.memories.list.path] }),
  });
}

export function useUpdateMemory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: number;
      updates: UpdateMemoryRequest;
    }) => {
      const validated = api.memories.update.input.parse(updates);
      const url = buildUrl(api.memories.update.path, { id });
      const res = await fetch(url, {
        method: api.memories.update.method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(validated),
      });
      if (!res.ok) {
        if (res.status === 400) {
          const err = parseWithLogging(
            api.memories.update.responses[400],
            await res.json(),
            "memories.update.400",
          );
          throw new Error(err.message);
        }
        if (res.status === 404) {
          const err = parseWithLogging(
            api.memories.update.responses[404],
            await res.json(),
            "memories.update.404",
          );
          throw new Error(err.message);
        }
        throw new Error("Failed to update memory");
      }
      return parseWithLogging(
        api.memories.update.responses[200],
        await res.json(),
        "memories.update.200",
      ) as MemoryResponse;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [api.memories.list.path] }),
  });
}

export function useDeleteMemory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.memories.delete.path, { id });
      const res = await fetch(url, {
        method: api.memories.delete.method,
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 404) {
          const err = parseWithLogging(
            api.memories.delete.responses[404],
            await res.json(),
            "memories.delete.404",
          );
          throw new Error(err.message);
        }
        throw new Error("Failed to delete memory");
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [api.memories.list.path] }),
  });
}
