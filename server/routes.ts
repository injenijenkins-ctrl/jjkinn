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

  const reflectiveQuiz = await storage.listQuizQuestions("reflective");
  if (reflectiveQuiz.length === 0) {
    const questions = [
      {
        prompt: "When you think about our future, what's one small detail that makes you smile?",
        optionA: "Traveling to new places",
        optionB: "Building a cozy home",
        optionC: "Sharing quiet mornings",
        optionD: "Supporting each other's dreams",
        correctOption: "ANY",
        explanation: "Every answer is beautiful because it reflects your unique heart.",
      },
      {
        prompt: "Which of these 'love languages' makes you feel most seen by me?",
        optionA: "Heartfelt conversations",
        optionB: "Small, thoughtful gestures",
        optionC: "Quality time together",
        optionD: "Encouraging words",
        correctOption: "ANY",
        explanation: "Knowing what moves you helps me love you better.",
      },
      {
        prompt: "If you could freeze time in one moment we've shared, which would it be?",
        optionA: "A moment of pure laughter",
        optionB: "A quiet, peaceful evening",
        optionC: "The first time we felt truly connected",
        optionD: "A challenge we overcame together",
        correctOption: "ANY",
        explanation: "The moments you cherish are the ones I want to multiply.",
      },
      {
        prompt: "What's a dream you've been hesitant to share that you'd want us to explore?",
        optionA: "A creative project",
        optionB: "A career shift",
        optionC: "A personal habit",
        optionD: "A new adventure",
        correctOption: "ANY",
        explanation: "Your dreams are safe with me, Gloria.",
      },
      {
        prompt: "How do you feel most comfortable expressing your deepest emotions?",
        optionA: "Through writing or notes",
        optionB: "In deep late-night talks",
        optionC: "Through actions and presence",
        optionD: "Through art or music",
        correctOption: "ANY",
        explanation: "I want to hear you in whichever way you choose to speak.",
      },
      {
        prompt: "What does 'home' feel like to you when we are together?",
        optionA: "Safety and security",
        optionB: "Excitement and joy",
        optionC: "Peace and stillness",
        optionD: "Growth and challenge",
        correctOption: "ANY",
        explanation: "Being your 'home' is my greatest honor.",
      },
      {
        prompt: "What's one thing you want to learn or experience together this year?",
        optionA: "A new skill or hobby",
        optionB: "A deeper spiritual connection",
        optionC: "More spontaneous trips",
        optionD: "Stronger communication",
        correctOption: "ANY",
        explanation: "Every year is a new chapter for us to write together.",
      },
      {
        prompt: "When you feel overwhelmed, what's the best way I can support you?",
        optionA: "Listening without fixing",
        optionB: "Giving you space",
        optionC: "Taking care of small tasks",
        optionD: "A long, quiet hug",
        correctOption: "ANY",
        explanation: "I'm here to be your anchor whenever the waves get high.",
      },
      {
        prompt: "Which part of your personality do you love the most right now?",
        optionA: "Your resilience",
        optionB: "Your kindness",
        optionC: "Your curiosity",
        optionD: "Your sense of humor",
        correctOption: "ANY",
        explanation: "I love every version of you, but seeing you love yourself is the best.",
      },
      {
        prompt: "What's one thing you've learned about yourself since we've been together?",
        optionA: "You're stronger than you thought",
        optionB: "You deserve deep happiness",
        optionC: "You love more fiercely than you knew",
        optionD: "You value peace more than anything",
        correctOption: "ANY",
        explanation: "Watching you grow is the most beautiful thing I've ever seen.",
      }
    ];

    for (let i = 0; i < questions.length; i++) {
      await storage.createQuizQuestion({
        quizId: "reflective",
        ...questions[i],
        sortOrder: i + 1,
      });
    }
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
    // Filter out responses older than 24 hours to "reset" the count
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const activeItems = items.filter(item => item.createdAtIso >= twentyFourHoursAgo);
    res.json(activeItems);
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
