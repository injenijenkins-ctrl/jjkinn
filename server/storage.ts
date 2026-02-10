import { eq, asc, desc } from "drizzle-orm";
import { db } from "./db";
import {
  memories,
  photos,
  quizQuestions,
  gameScores,
  valentineResponses,
  bucketList,
  type MemoryResponse,
  type CreateMemoryRequest,
  type UpdateMemoryRequest,
  type PhotoResponse,
  type CreatePhotoRequest,
  type UpdatePhotoRequest,
  type QuizQuestionResponse,
  type CreateQuizQuestionRequest,
  type UpdateQuizQuestionRequest,
  type GameScoreResponse,
  type CreateGameScoreRequest,
  type ValentineResponseResponse,
  type CreateValentineResponseRequest,
} from "@shared/schema";

export interface IStorage {
  // Memories
  listMemories(): Promise<MemoryResponse[]>;
  createMemory(input: CreateMemoryRequest): Promise<MemoryResponse>;
  updateMemory(id: number, updates: UpdateMemoryRequest): Promise<MemoryResponse>;
  deleteMemory(id: number): Promise<void>;

  // Photos
  listPhotos(): Promise<PhotoResponse[]>;
  createPhoto(input: CreatePhotoRequest): Promise<PhotoResponse>;
  updatePhoto(id: number, updates: UpdatePhotoRequest): Promise<PhotoResponse>;
  deletePhoto(id: number): Promise<void>;

  // Quizzes
  listQuizQuestions(quizId: string): Promise<QuizQuestionResponse[]>;
  createQuizQuestion(
    input: CreateQuizQuestionRequest,
  ): Promise<QuizQuestionResponse>;
  updateQuizQuestion(
    id: number,
    updates: UpdateQuizQuestionRequest,
  ): Promise<QuizQuestionResponse>;
  deleteQuizQuestion(id: number): Promise<void>;

  // Scores
  listScores(gameId?: string): Promise<GameScoreResponse[]>;
  createScore(input: CreateGameScoreRequest): Promise<GameScoreResponse>;

  // Valentine responses
  listValentineResponses(): Promise<ValentineResponseResponse[]>;
  createValentineResponse(
    input: CreateValentineResponseRequest,
  ): Promise<ValentineResponseResponse>;
}

export class DatabaseStorage implements IStorage {
  async listMemories(): Promise<MemoryResponse[]> {
    return await db.select().from(memories).orderBy(asc(memories.sortOrder), asc(memories.id));
  }

  async createMemory(input: CreateMemoryRequest): Promise<MemoryResponse> {
    const [created] = await db.insert(memories).values(input).returning();
    return created;
  }

  async updateMemory(id: number, updates: UpdateMemoryRequest): Promise<MemoryResponse> {
    const [updated] = await db
      .update(memories)
      .set(updates)
      .where(eq(memories.id, id))
      .returning();
    return updated;
  }

  async deleteMemory(id: number): Promise<void> {
    await db.delete(memories).where(eq(memories.id, id));
  }

  async listPhotos(): Promise<PhotoResponse[]> {
    return await db.select().from(photos).orderBy(asc(photos.sortOrder), asc(photos.id));
  }

  async createPhoto(input: CreatePhotoRequest): Promise<PhotoResponse> {
    const [created] = await db.insert(photos).values(input).returning();
    return created;
  }

  async updatePhoto(id: number, updates: UpdatePhotoRequest): Promise<PhotoResponse> {
    const [updated] = await db
      .update(photos)
      .set(updates)
      .where(eq(photos.id, id))
      .returning();
    return updated;
  }

  async deletePhoto(id: number): Promise<void> {
    await db.delete(photos).where(eq(photos.id, id));
  }

  async listQuizQuestions(quizId: string): Promise<QuizQuestionResponse[]> {
    return await db
      .select()
      .from(quizQuestions)
      .where(eq(quizQuestions.quizId, quizId))
      .orderBy(asc(quizQuestions.sortOrder), asc(quizQuestions.id));
  }

  async createQuizQuestion(
    input: CreateQuizQuestionRequest,
  ): Promise<QuizQuestionResponse> {
    const [created] = await db.insert(quizQuestions).values(input).returning();
    return created;
  }

  async updateQuizQuestion(
    id: number,
    updates: UpdateQuizQuestionRequest,
  ): Promise<QuizQuestionResponse> {
    const [updated] = await db
      .update(quizQuestions)
      .set(updates)
      .where(eq(quizQuestions.id, id))
      .returning();
    return updated;
  }

  async deleteQuizQuestion(id: number): Promise<void> {
    await db.delete(quizQuestions).where(eq(quizQuestions.id, id));
  }

  async listScores(gameId?: string): Promise<GameScoreResponse[]> {
    if (gameId) {
      return await db
        .select()
        .from(gameScores)
        .where(eq(gameScores.gameId, gameId))
        .orderBy(desc(gameScores.score), asc(gameScores.id));
    }

    return await db.select().from(gameScores).orderBy(desc(gameScores.score), asc(gameScores.id));
  }

  async createScore(input: CreateGameScoreRequest): Promise<GameScoreResponse> {
    const [created] = await db.insert(gameScores).values(input).returning();
    return created;
  }

  async listValentineResponses(): Promise<ValentineResponseResponse[]> {
    return await db
      .select()
      .from(valentineResponses)
      .orderBy(desc(valentineResponses.id));
  }

  async createValentineResponse(
    input: CreateValentineResponseRequest,
  ): Promise<ValentineResponseResponse> {
    const [created] = await db.insert(valentineResponses).values(input).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
