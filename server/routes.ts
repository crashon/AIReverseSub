import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { youtubeService } from "./services/youtube";
import { translationService } from "./services/translation";
import { subtitleService } from "./services/subtitle";
import { insertTranslationJobSchema } from "@shared/schema";
import multer from "multer";
import { z } from "zod";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { 
    fileSize: 10 * 1024 * 1024, // 10MB limit for subtitle files
    files: 1
  },
  fileFilter: (req, file, cb) => {
    // Only allow subtitle files
    const allowedMimeTypes = ['text/plain', 'application/x-subrip'];
    const allowedExtensions = ['.srt', '.vtt'];
    
    const fileExtension = file.originalname.toLowerCase().substring(file.originalname.lastIndexOf('.'));
    
    if (allowedMimeTypes.includes(file.mimetype) || allowedExtensions.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error('Only SRT and VTT subtitle files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Create translation job
  app.post("/api/translation-jobs", async (req, res) => {
    try {
      const validatedData = insertTranslationJobSchema.parse(req.body);
      const job = await storage.createTranslationJob(validatedData);
      
      // Start processing in background
      processTranslationJob(job.id).catch(console.error);
      
      res.json(job);
    } catch (error) {
      res.status(400).json({ 
        message: error instanceof z.ZodError ? error.message : "Invalid request data" 
      });
    }
  });

  // Get translation job status
  app.get("/api/translation-jobs/:id", async (req, res) => {
    try {
      const job = await storage.getTranslationJob(req.params.id);
      if (!job) {
        return res.status(404).json({ message: "Translation job not found" });
      }
      res.json(job);
    } catch (error) {
      res.status(500).json({ message: "Failed to get translation job" });
    }
  });

  // Update translation job
  app.patch("/api/translation-jobs/:id", async (req, res) => {
    try {
      const job = await storage.updateTranslationJob(req.params.id, req.body);
      if (!job) {
        return res.status(404).json({ message: "Translation job not found" });
      }
      
      // If uploading original subtitles, start translation process
      if (req.body.originalSubtitles && req.body.status === 'translating') {
        processTranslationJobFromSubtitles(req.params.id, req.body.originalSubtitles).catch(console.error);
      }
      
      res.json(job);
    } catch (error) {
      res.status(500).json({ message: "Failed to update translation job" });
    }
  });

  // Get all translation jobs
  app.get("/api/translation-jobs", async (req, res) => {
    try {
      const jobs = await storage.getAllTranslationJobs();
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ message: "Failed to get translation jobs" });
    }
  });

  // Upload subtitle file
  app.post("/api/upload-subtitle", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const content = req.file.buffer.toString("utf-8");
      const subtitles = subtitleService.parseSrtFile(content);
      
      res.json({ subtitles });
    } catch (error) {
      res.status(500).json({ message: "Failed to parse subtitle file" });
    }
  });

  // Download processed subtitles
  app.get("/api/translation-jobs/:id/download/:format", async (req, res) => {
    try {
      const { id, format } = req.params;
      const job = await storage.getTranslationJob(id);
      
      if (!job || !job.translatedSubtitles) {
        return res.status(404).json({ message: "Translation not found or not completed" });
      }

      const subtitles = job.translatedSubtitles as any[];
      let content: string;
      let mimeType: string;
      let extension: string;

      switch (format) {
        case "srt":
          content = subtitleService.generateSrt(subtitles);
          mimeType = "application/x-subrip";
          extension = "srt";
          break;
        case "vtt":
          content = subtitleService.generateVtt(subtitles);
          mimeType = "text/vtt";
          extension = "vtt";
          break;
        case "ass":
          content = subtitleService.generateAss(subtitles);
          mimeType = "text/plain";
          extension = "ass";
          break;
        default:
          return res.status(400).json({ message: "Unsupported format" });
      }

      res.setHeader("Content-Type", mimeType);
      res.setHeader("Content-Disposition", `attachment; filename="subtitles.${extension}"`);
      res.send(content);
    } catch (error) {
      res.status(500).json({ message: "Failed to generate subtitle file" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

async function processTranslationJobFromSubtitles(jobId: string, originalSubtitles: any[]) {
  try {
    const job = await storage.getTranslationJob(jobId);
    if (!job) return;

    // Start translation from uploaded subtitles
    await storage.updateTranslationJob(jobId, {
      status: "translating",
      progress: 40
    });

    const translatedSubtitles = await translationService.translateSubtitles(
      originalSubtitles,
      job.sourceLanguage,
      job.targetLanguage,
      job.intermediateLanguage
    );

    await storage.updateTranslationJob(jobId, {
      progress: 70
    });

    // Apply tone adjustment
    await storage.updateTranslationJob(jobId, { 
      status: "adjusting_tone", 
      progress: 80 
    });

    const finalSubtitles = await translationService.adjustTone(
      translatedSubtitles,
      job.toneStyle,
      job.customTone || undefined
    );

    // Complete the job
    await storage.updateTranslationJob(jobId, {
      status: "completed",
      progress: 100,
      translatedSubtitles: finalSubtitles as any
    });

  } catch (error) {
    console.error("Translation job failed:", error);
    await storage.updateTranslationJob(jobId, {
      status: "failed",
      errorMessage: error instanceof Error ? error.message : "Unknown error"
    });
  }
}

async function processTranslationJob(jobId: string) {
  try {
    // Update status to extracting
    await storage.updateTranslationJob(jobId, { 
      status: "extracting", 
      progress: 10 
    });

    const job = await storage.getTranslationJob(jobId);
    if (!job) return;

    let originalSubtitles;
    
    if (job.sourceUrl) {
      // Extract from YouTube
      originalSubtitles = await youtubeService.extractSubtitles(job.sourceUrl);
    } else {
      throw new Error("No source URL provided");
    }

    await storage.updateTranslationJob(jobId, {
      originalSubtitles: originalSubtitles as any,
      progress: 30
    });

    // Start translation
    await storage.updateTranslationJob(jobId, { 
      status: "translating", 
      progress: 40 
    });

    const translatedSubtitles = await translationService.translateSubtitles(
      originalSubtitles,
      job.sourceLanguage,
      job.targetLanguage,
      job.intermediateLanguage
    );

    await storage.updateTranslationJob(jobId, {
      progress: 70
    });

    // Apply tone adjustment
    await storage.updateTranslationJob(jobId, { 
      status: "adjusting_tone", 
      progress: 80 
    });

    const finalSubtitles = await translationService.adjustTone(
      translatedSubtitles,
      job.toneStyle,
      job.customTone || undefined
    );

    // Complete the job
    await storage.updateTranslationJob(jobId, {
      status: "completed",
      progress: 100,
      translatedSubtitles: finalSubtitles as any
    });

  } catch (error) {
    console.error("Translation job failed:", error);
    await storage.updateTranslationJob(jobId, {
      status: "failed",
      errorMessage: error instanceof Error ? error.message : "Unknown error"
    });
  }
}
