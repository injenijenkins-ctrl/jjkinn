import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { CreatePhotoRequest, UpdatePhotoRequest, PhotoResponse } from "@shared/schema";
import { z } from "zod";

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function usePhotos() {
  return useQuery({
    queryKey: [api.photos.list.path],
    queryFn: async () => {
      const res = await fetch(api.photos.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch photos");
      return parseWithLogging(api.photos.list.responses[200], await res.json(), "photos.list");
    },
  });
}

export function useCreatePhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreatePhotoRequest) => {
      const validated = api.photos.create.input.parse(data);
      const res = await fetch(api.photos.create.path, {
        method: api.photos.create.method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(validated),
      });
      if (!res.ok) {
        if (res.status === 400) {
          const err = parseWithLogging(
            api.photos.create.responses[400],
            await res.json(),
            "photos.create.400",
          );
          throw new Error(err.message);
        }
        throw new Error("Failed to create photo");
      }
      return parseWithLogging(
        api.photos.create.responses[201],
        await res.json(),
        "photos.create.201",
      ) as PhotoResponse;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [api.photos.list.path] }),
  });
}

export function useUpdatePhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: UpdatePhotoRequest }) => {
      const validated = api.photos.update.input.parse(updates);
      const url = buildUrl(api.photos.update.path, { id });
      const res = await fetch(url, {
        method: api.photos.update.method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(validated),
      });
      if (!res.ok) {
        if (res.status === 400) {
          const err = parseWithLogging(
            api.photos.update.responses[400],
            await res.json(),
            "photos.update.400",
          );
          throw new Error(err.message);
        }
        if (res.status === 404) {
          const err = parseWithLogging(
            api.photos.update.responses[404],
            await res.json(),
            "photos.update.404",
          );
          throw new Error(err.message);
        }
        throw new Error("Failed to update photo");
      }
      return parseWithLogging(
        api.photos.update.responses[200],
        await res.json(),
        "photos.update.200",
      ) as PhotoResponse;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [api.photos.list.path] }),
  });
}

export function useDeletePhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.photos.delete.path, { id });
      const res = await fetch(url, {
        method: api.photos.delete.method,
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 404) {
          const err = parseWithLogging(
            api.photos.delete.responses[404],
            await res.json(),
            "photos.delete.404",
          );
          throw new Error(err.message);
        }
        throw new Error("Failed to delete photo");
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [api.photos.list.path] }),
  });
}
