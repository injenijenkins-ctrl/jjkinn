import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type {
  CreateQuizQuestionRequest,
  UpdateQuizQuestionRequest,
  QuizQuestionResponse,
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

export function useQuizQuestions(quizId: string) {
  return useQuery({
    queryKey: [api.quizzes.listQuestions.path, quizId],
    queryFn: async () => {
      const url = buildUrl(api.quizzes.listQuestions.path, { quizId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch quiz questions");
      return parseWithLogging(
        api.quizzes.listQuestions.responses[200],
        await res.json(),
        "quizzes.listQuestions",
      );
    },
  });
}

export function useCreateQuizQuestion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      quizId,
      ...data
    }: { quizId: string } & Omit<CreateQuizQuestionRequest, "quizId">) => {
      const validated = api.quizzes.createQuestion.input.parse(data);
      const url = buildUrl(api.quizzes.createQuestion.path, { quizId });
      const res = await fetch(url, {
        method: api.quizzes.createQuestion.method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(validated),
      });
      if (!res.ok) {
        if (res.status === 400) {
          const err = parseWithLogging(
            api.quizzes.createQuestion.responses[400],
            await res.json(),
            "quizzes.createQuestion.400",
          );
          throw new Error(err.message);
        }
        throw new Error("Failed to create quiz question");
      }
      return parseWithLogging(
        api.quizzes.createQuestion.responses[201],
        await res.json(),
        "quizzes.createQuestion.201",
      ) as QuizQuestionResponse;
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: [api.quizzes.listQuestions.path, variables.quizId] });
    },
  });
}

export function useUpdateQuizQuestion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: number;
      updates: UpdateQuizQuestionRequest;
    }) => {
      const validated = api.quizzes.updateQuestion.input.parse(updates);
      const url = buildUrl(api.quizzes.updateQuestion.path, { id });
      const res = await fetch(url, {
        method: api.quizzes.updateQuestion.method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(validated),
      });
      if (!res.ok) {
        if (res.status === 400) {
          const err = parseWithLogging(
            api.quizzes.updateQuestion.responses[400],
            await res.json(),
            "quizzes.updateQuestion.400",
          );
          throw new Error(err.message);
        }
        if (res.status === 404) {
          const err = parseWithLogging(
            api.quizzes.updateQuestion.responses[404],
            await res.json(),
            "quizzes.updateQuestion.404",
          );
          throw new Error(err.message);
        }
        throw new Error("Failed to update quiz question");
      }
      return parseWithLogging(
        api.quizzes.updateQuestion.responses[200],
        await res.json(),
        "quizzes.updateQuestion.200",
      ) as QuizQuestionResponse;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [api.quizzes.listQuestions.path] });
    },
  });
}

export function useDeleteQuizQuestion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.quizzes.deleteQuestion.path, { id });
      const res = await fetch(url, {
        method: api.quizzes.deleteQuestion.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete quiz question");
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [api.quizzes.listQuestions.path] });
    },
  });
}
