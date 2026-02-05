import { z } from "zod";
import {
  insertGameScoreSchema,
  insertMemorySchema,
  insertPhotoSchema,
  insertQuizQuestionSchema,
  insertValentineResponseSchema,
  memories,
  photos,
  quizQuestions,
  gameScores,
  valentineResponses,
} from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  memories: {
    list: {
      method: "GET" as const,
      path: "/api/memories",
      responses: {
        200: z.array(z.custom<typeof memories.$inferSelect>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/memories",
      input: insertMemorySchema,
      responses: {
        201: z.custom<typeof memories.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: "PUT" as const,
      path: "/api/memories/:id",
      input: insertMemorySchema.partial(),
      responses: {
        200: z.custom<typeof memories.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: "DELETE" as const,
      path: "/api/memories/:id",
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  photos: {
    list: {
      method: "GET" as const,
      path: "/api/photos",
      responses: {
        200: z.array(z.custom<typeof photos.$inferSelect>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/photos",
      input: insertPhotoSchema,
      responses: {
        201: z.custom<typeof photos.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: "PUT" as const,
      path: "/api/photos/:id",
      input: insertPhotoSchema.partial(),
      responses: {
        200: z.custom<typeof photos.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: "DELETE" as const,
      path: "/api/photos/:id",
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  quizzes: {
    listQuestions: {
      method: "GET" as const,
      path: "/api/quizzes/:quizId/questions",
      responses: {
        200: z.array(z.custom<typeof quizQuestions.$inferSelect>()),
      },
    },
    createQuestion: {
      method: "POST" as const,
      path: "/api/quizzes/:quizId/questions",
      input: insertQuizQuestionSchema.omit({ quizId: true }),
      responses: {
        201: z.custom<typeof quizQuestions.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    updateQuestion: {
      method: "PUT" as const,
      path: "/api/quiz-questions/:id",
      input: insertQuizQuestionSchema.partial().omit({ quizId: true }),
      responses: {
        200: z.custom<typeof quizQuestions.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    deleteQuestion: {
      method: "DELETE" as const,
      path: "/api/quiz-questions/:id",
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  scores: {
    list: {
      method: "GET" as const,
      path: "/api/scores",
      input: z
        .object({
          gameId: z.string().optional(),
        })
        .optional(),
      responses: {
        200: z.array(z.custom<typeof gameScores.$inferSelect>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/scores",
      input: insertGameScoreSchema,
      responses: {
        201: z.custom<typeof gameScores.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  valentine: {
    list: {
      method: "GET" as const,
      path: "/api/valentine/responses",
      responses: {
        200: z.array(z.custom<typeof valentineResponses.$inferSelect>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/valentine/responses",
      input: insertValentineResponseSchema,
      responses: {
        201: z.custom<typeof valentineResponses.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
};

export function buildUrl(
  path: string,
  params?: Record<string, string | number>
): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type MemoriesListResponse = z.infer<typeof api.memories.list.responses[200]>;
export type MemoryCreateInput = z.infer<typeof api.memories.create.input>;
export type MemoryResponse = z.infer<typeof api.memories.create.responses[201]>;
export type MemoryUpdateInput = z.infer<typeof api.memories.update.input>;

export type PhotosListResponse = z.infer<typeof api.photos.list.responses[200]>;
export type PhotoCreateInput = z.infer<typeof api.photos.create.input>;
export type PhotoResponse = z.infer<typeof api.photos.create.responses[201]>;
export type PhotoUpdateInput = z.infer<typeof api.photos.update.input>;

export type QuizQuestionsListResponse = z.infer<
  typeof api.quizzes.listQuestions.responses[200]
>;
export type QuizQuestionCreateInput = z.infer<
  typeof api.quizzes.createQuestion.input
>;
export type QuizQuestionResponse = z.infer<
  typeof api.quizzes.createQuestion.responses[201]
>;
export type QuizQuestionUpdateInput = z.infer<
  typeof api.quizzes.updateQuestion.input
>;

export type ScoresListResponse = z.infer<typeof api.scores.list.responses[200]>;
export type ScoreCreateInput = z.infer<typeof api.scores.create.input>;
export type ScoreResponse = z.infer<typeof api.scores.create.responses[201]>;

export type ValentineResponsesListResponse = z.infer<
  typeof api.valentine.list.responses[200]
>;
export type ValentineResponseCreateInput = z.infer<
  typeof api.valentine.create.input
>;
export type ValentineResponseResponse = z.infer<
  typeof api.valentine.create.responses[201]
>;

export type ValidationError = z.infer<typeof errorSchemas.validation>;
export type NotFoundError = z.infer<typeof errorSchemas.notFound>;
export type InternalError = z.infer<typeof errorSchemas.internal>;
