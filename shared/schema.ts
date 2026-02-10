import { pgTable, text, serial, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const memories = pgTable("memories", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  note: text("note").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const photos = pgTable("photos", {
  id: serial("id").primaryKey(),
  caption: text("caption").notNull(),
  imageUrl: text("image_url").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const quizQuestions = pgTable("quiz_questions", {
  id: serial("id").primaryKey(),
  quizId: text("quiz_id").notNull(),
  prompt: text("prompt").notNull(),
  optionA: text("option_a").notNull(),
  optionB: text("option_b").notNull(),
  optionC: text("option_c").notNull(),
  optionD: text("option_d").notNull(),
  correctOption: text("correct_option").notNull(),
  explanation: text("explanation").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const gameScores = pgTable("game_scores", {
  id: serial("id").primaryKey(),
  gameId: text("game_id").notNull(),
  playerName: text("player_name").notNull(),
  score: integer("score").notNull(),
});

export const bucketList = pgTable("bucket_list", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  location: text("location"),
  imageUrl: text("image_url"),
  isCompleted: boolean("is_completed").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const valentineResponses = pgTable("valentine_responses", {
  id: serial("id").primaryKey(),
  answer: text("answer").notNull(),
  noCount: integer("no_count").notNull().default(0),
  createdAtIso: text("created_at_iso").notNull(),
});

export const insertMemorySchema = createInsertSchema(memories).omit({ id: true });
export const insertBucketItemSchema = createInsertSchema(bucketList).omit({ id: true });
export type BucketItem = typeof bucketList.$inferSelect;
export type InsertBucketItem = z.infer<typeof insertBucketItemSchema>;
export const insertPhotoSchema = createInsertSchema(photos).omit({ id: true });
export const insertQuizQuestionSchema = createInsertSchema(quizQuestions).omit({
  id: true,
});
export const insertGameScoreSchema = createInsertSchema(gameScores).omit({ id: true });
export const insertValentineResponseSchema = createInsertSchema(valentineResponses).omit({
  id: true,
});

export type Memory = typeof memories.$inferSelect;
export type InsertMemory = z.infer<typeof insertMemorySchema>;

export type Photo = typeof photos.$inferSelect;
export type InsertPhoto = z.infer<typeof insertPhotoSchema>;

export type QuizQuestion = typeof quizQuestions.$inferSelect;
export type InsertQuizQuestion = z.infer<typeof insertQuizQuestionSchema>;

export type GameScore = typeof gameScores.$inferSelect;
export type InsertGameScore = z.infer<typeof insertGameScoreSchema>;

export type ValentineResponse = typeof valentineResponses.$inferSelect;
export type InsertValentineResponse = z.infer<typeof insertValentineResponseSchema>;

export type CreateMemoryRequest = InsertMemory;
export type UpdateMemoryRequest = Partial<InsertMemory>;
export type MemoryResponse = Memory;

export type CreatePhotoRequest = InsertPhoto;
export type UpdatePhotoRequest = Partial<InsertPhoto>;
export type PhotoResponse = Photo;

export type CreateQuizQuestionRequest = InsertQuizQuestion;
export type UpdateQuizQuestionRequest = Partial<InsertQuizQuestion>;
export type QuizQuestionResponse = QuizQuestion;

export type CreateGameScoreRequest = InsertGameScore;
export type GameScoreResponse = GameScore;

export type CreateValentineResponseRequest = InsertValentineResponse;
export type ValentineResponseResponse = ValentineResponse;
