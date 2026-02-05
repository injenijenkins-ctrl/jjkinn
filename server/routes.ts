import type { Express } from "express";
import type { Server } from "http";
import { z } from "zod";
import { api } from "@shared/routes";
import { storage } from "./storage";

async function seedDatabase(): Promise<void> {
  const existingPhotos = await storage.listPhotos();
  if (existingPhotos.length === 0) {
    await storage.createPhoto({
      caption: "Our favorite moment",
      imageUrl:
        "https://images.unsplash.com/photo-1529257414771-1960fdbfd1d2?auto=format&fit=crop&w=1200&q=80",
      sortOrder: 1,
    });
    await storage.createPhoto({
      caption: "A cozy day together",
      imageUrl:
        "https://images.unsplash.com/photo-1520975682031-a0a2bf77d112?auto=format&fit=crop&w=1200&q=80",
      sortOrder: 2,
    });
    await storage.createPhoto({
      caption: "Laughing with you",
      imageUrl:
        "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
      sortOrder: 3,
    });
  }

  const existingMemories = await storage.listMemories();
  if (existingMemories.length === 0) {
    await storage.createMemory({
      title: "First time I realized",
      note: "I realized I felt safe and happy around you in a way I never want to lose.",
      sortOrder: 1,
    });
    await storage.createMemory({
      title: "Little things I love",
      note: "The way you laugh, your kindness, and how you make ordinary days feel special.",
      sortOrder: 2,
    });
    await storage.createMemory({
      title: "A promise",
      note: "I will always choose you, support you, and keep learning how to love you better.",
      sortOrder: 3,
    });
  }

  const relationshipQuiz = await storage.listQuizQuestions("relationship");
  if (relationshipQuiz.length === 0) {
    await storage.createQuizQuestion({
      quizId: "relationship",
      prompt: "What does a great date night include?",
      optionA: "Fancy restaurant only",
      optionB: "Quality time + laughter",
      optionC: "Silence and scrolling",
      optionD: "A strict schedule",
      correctOption: "B",
      explanation: "The best nights are about connection and having fun together.",
      sortOrder: 1,
    });
    await storage.createQuizQuestion({
      quizId: "relationship",
      prompt: "A good love note should be…",
      optionA: "Short and cold",
      optionB: "Honest and specific",
      optionC: "Copied from the internet",
      optionD: "Only about gifts",
      correctOption: "B",
      explanation: "Specific, real details always feel the most meaningful.",
      sortOrder: 2,
    });
    await storage.createQuizQuestion({
      quizId: "relationship",
      prompt: "When something feels hard, we should…",
      optionA: "Ignore it",
      optionB: "Blame each other",
      optionC: "Talk kindly and solve it together",
      optionD: "Compete",
      correctOption: "C",
      explanation: "Being on the same team matters more than being right.",
      sortOrder: 3,
    });
  }

  const favoritesQuiz = await storage.listQuizQuestions("favorites");
  if (favoritesQuiz.length === 0) {
    await storage.createQuizQuestion({
      quizId: "favorites",
      prompt: "Pick the coziest vibe:",
      optionA: "Warm blanket + movie",
      optionB: "Loud crowd",
      optionC: "Work emails",
      optionD: "Long errands",
      correctOption: "A",
      explanation: "Cozy time together wins.",
      sortOrder: 1,
    });
    await storage.createQuizQuestion({
      quizId: "favorites",
      prompt: "Best kind of surprise?",
      optionA: "Nothing ever",
      optionB: "A thoughtful note",
      optionC: "Being stood up",
      optionD: "Extra chores",
      correctOption: "B",
      explanation: "Thoughtful beats expensive every time.",
      sortOrder: 2,
    });
    await storage.createQuizQuestion({
      quizId: "favorites",
      prompt: "Favorite way to spend a weekend?",
      optionA: "Together doing something fun",
      optionB: "Arguing",
      optionC: "Staring at walls",
      optionD: "Only working",
      correctOption: "A",
      explanation: "Shared experiences make the best memories.",
      sortOrder: 3,
    });
  }
}

function parseIdParam(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return NaN;
  return n;
}

import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  await seedDatabase();

  registerObjectStorageRoutes(app);

  // Memories
  app.get(api.memories.list.path, async (_req, res) => {
    const items = await storage.listMemories();
    res.json(items);
  });

  app.post(api.memories.create.path, async (req, res) => {
    try {
      const input = api.memories.create.input.parse(req.body);
      const created = await storage.createMemory(input);
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid request",
          field: err.errors[0]?.path?.join("."),
        });
      }
      throw err;
    }
  });

  app.put(api.memories.update.path, async (req, res) => {
    try {
      const id = parseIdParam(req.params.id);
      if (!id) return res.status(404).json({ message: "Not found" });
      const updates = api.memories.update.input.parse(req.body);
      const updated = await storage.updateMemory(id, updates);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid request",
          field: err.errors[0]?.path?.join("."),
        });
      }
      return res.status(404).json({ message: "Not found" });
    }
  });

  app.delete(api.memories.delete.path, async (req, res) => {
    const id = parseIdParam(req.params.id);
    if (!id) return res.status(404).json({ message: "Not found" });
    await storage.deleteMemory(id);
    res.status(204).end();
  });

  // Photos
  app.get(api.photos.list.path, async (_req, res) => {
    const items = await storage.listPhotos();
    res.json(items);
  });

  app.post(api.photos.create.path, async (req, res) => {
    try {
      const input = api.photos.create.input.parse(req.body);
      const created = await storage.createPhoto(input);
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid request",
          field: err.errors[0]?.path?.join("."),
        });
      }
      throw err;
    }
  });

  app.put(api.photos.update.path, async (req, res) => {
    try {
      const id = parseIdParam(req.params.id);
      if (!id) return res.status(404).json({ message: "Not found" });
      const updates = api.photos.update.input.parse(req.body);
      const updated = await storage.updatePhoto(id, updates);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid request",
          field: err.errors[0]?.path?.join("."),
        });
      }
      return res.status(404).json({ message: "Not found" });
    }
  });

  app.delete(api.photos.delete.path, async (req, res) => {
    const id = parseIdParam(req.params.id);
    if (!id) return res.status(404).json({ message: "Not found" });
    await storage.deletePhoto(id);
    res.status(204).end();
  });

  // Quizzes
  app.get(api.quizzes.listQuestions.path, async (req, res) => {
    const quizId = String(req.params.quizId ?? "");
    const items = await storage.listQuizQuestions(quizId);
    res.json(items);
  });

  app.post(api.quizzes.createQuestion.path, async (req, res) => {
    try {
      const quizId = String(req.params.quizId ?? "");
      const input = api.quizzes.createQuestion.input.parse(req.body);
      const created = await storage.createQuizQuestion({ ...input, quizId });
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid request",
          field: err.errors[0]?.path?.join("."),
        });
      }
      throw err;
    }
  });

  app.put(api.quizzes.updateQuestion.path, async (req, res) => {
    try {
      const id = parseIdParam(req.params.id);
      if (!id) return res.status(404).json({ message: "Not found" });
      const updates = api.quizzes.updateQuestion.input.parse(req.body);
      const updated = await storage.updateQuizQuestion(id, updates);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid request",
          field: err.errors[0]?.path?.join("."),
        });
      }
      return res.status(404).json({ message: "Not found" });
    }
  });

  app.delete(api.quizzes.deleteQuestion.path, async (req, res) => {
    const id = parseIdParam(req.params.id);
    if (!id) return res.status(404).json({ message: "Not found" });
    await storage.deleteQuizQuestion(id);
    res.status(204).end();
  });

  // Scores
  app.get(api.scores.list.path, async (req, res) => {
    const parsed = api.scores.list.input?.safeParse(req.query);
    const gameId = parsed?.success ? parsed.data?.gameId : undefined;
    const items = await storage.listScores(gameId);
    res.json(items);
  });

  app.post(api.scores.create.path, async (req, res) => {
    try {
      const input = api.scores.create.input
        .extend({ score: z.coerce.number() })
        .parse(req.body);
      const created = await storage.createScore(input);
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid request",
          field: err.errors[0]?.path?.join("."),
        });
      }
      throw err;
    }
  });

  // Valentine responses
  app.get(api.valentine.list.path, async (_req, res) => {
    const items = await storage.listValentineResponses();
    res.json(items);
  });

  app.post(api.valentine.create.path, async (req, res) => {
    try {
      const input = api.valentine.create.input
        .extend({ noCount: z.coerce.number() })
        .parse(req.body);
      const created = await storage.createValentineResponse(input);
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid request",
          field: err.errors[0]?.path?.join("."),
        });
      }
      throw err;
    }
  });

  return httpServer;
}
