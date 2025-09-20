import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const translationJobs = pgTable("translation_jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sourceUrl: text("source_url"),
  sourceLanguage: text("source_language").notNull(),
  intermediateLanguage: text("intermediate_language").notNull(),
  targetLanguage: text("target_language").notNull(),
  toneStyle: text("tone_style").notNull(),
  customTone: text("custom_tone"),
  status: text("status").notNull().default("pending"), // pending, extracting, translating, adjusting_tone, completed, failed
  progress: integer("progress").notNull().default(0),
  originalSubtitles: jsonb("original_subtitles"),
  translatedSubtitles: jsonb("translated_subtitles"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertTranslationJobSchema = createInsertSchema(translationJobs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  progress: z.number().default(0)
});

export type InsertTranslationJob = z.infer<typeof insertTranslationJobSchema>;
export type TranslationJob = typeof translationJobs.$inferSelect;

export interface SubtitleEntry {
  index: number;
  startTime: string;
  endTime: string;
  text: string;
}

export interface TranslationStep {
  step: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
}

export const SUPPORTED_LANGUAGES = {
  en: "English",
  ko: "한국어 (Korean)",
  ja: "日本語 (Japanese)",
  zh: "中文 (Chinese)",
  es: "Español (Spanish)",
  th: "ไทย (Thai)",
  vi: "Tiếng Việt (Vietnamese)",
  id: "Bahasa Indonesia",
  ms: "Bahasa Melayu",
  hi: "हिन्दी (Hindi)",
} as const;

export const TONE_STYLES = {
  conversational: "자연스러운 대화체",
  documentary: "다큐멘터리",
  horror: "공포/스릴러",
  humorous: "유머러스",
  custom: "커스텀",
} as const;
