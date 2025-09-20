import { type TranslationJob, type InsertTranslationJob } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createTranslationJob(job: InsertTranslationJob): Promise<TranslationJob>;
  getTranslationJob(id: string): Promise<TranslationJob | undefined>;
  updateTranslationJob(id: string, updates: Partial<TranslationJob>): Promise<TranslationJob | undefined>;
  getAllTranslationJobs(): Promise<TranslationJob[]>;
}

export class MemStorage implements IStorage {
  private jobs: Map<string, TranslationJob>;

  constructor() {
    this.jobs = new Map();
  }

  async createTranslationJob(insertJob: InsertTranslationJob): Promise<TranslationJob> {
    const id = randomUUID();
    const now = new Date();
    const job: TranslationJob = {
      ...insertJob,
      id,
      progress: insertJob.progress || 0,
      customTone: insertJob.customTone || null,
      sourceUrl: insertJob.sourceUrl || null,
      createdAt: now,
      updatedAt: now,
    };
    this.jobs.set(id, job);
    return job;
  }

  async getTranslationJob(id: string): Promise<TranslationJob | undefined> {
    return this.jobs.get(id);
  }

  async updateTranslationJob(id: string, updates: Partial<TranslationJob>): Promise<TranslationJob | undefined> {
    const job = this.jobs.get(id);
    if (!job) return undefined;

    const updatedJob: TranslationJob = {
      ...job,
      ...updates,
      updatedAt: new Date(),
    };
    this.jobs.set(id, updatedJob);
    return updatedJob;
  }

  async getAllTranslationJobs(): Promise<TranslationJob[]> {
    return Array.from(this.jobs.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }
}

export const storage = new MemStorage();
