import { execFile } from "child_process";
import { promisify } from "util";
import path from "path";
import fs from "fs/promises";
import { SubtitleEntry } from "@shared/schema";

const execFileAsync = promisify(execFile);

export class YouTubeService {
  private async ensureYtDlp(): Promise<void> {
    try {
      await execFileAsync("yt-dlp", ["--version"], { timeout: 10000 });
    } catch (error) {
      throw new Error("YouTube subtitle extraction is temporarily unavailable. Please try uploading an SRT file instead.");
    }
  }

  private validateYouTubeUrl(url: string): boolean {
    try {
      const parsedUrl = new URL(url);
      const allowedDomains = ['youtube.com', 'www.youtube.com', 'youtu.be', 'm.youtube.com'];
      return allowedDomains.includes(parsedUrl.hostname);
    } catch {
      return false;
    }
  }

  async extractSubtitles(videoUrl: string): Promise<SubtitleEntry[]> {
    await this.ensureYtDlp();

    if (!this.validateYouTubeUrl(videoUrl)) {
      throw new Error("Invalid YouTube URL. Please provide a valid YouTube video URL.");
    }

    const tempDir = path.join(process.cwd(), "temp");
    await fs.mkdir(tempDir, { recursive: true });

    const outputTemplate = path.join(tempDir, "video.%(ext)s");
    
    try {
      // First try to get available subtitles
      const { stdout: subtitleList } = await execFileAsync(
        "yt-dlp", 
        ["--list-subs", videoUrl],
        { timeout: 30000 }
      );

      if (subtitleList.includes("en") || subtitleList.includes("auto")) {
        // Download existing subtitles
        await execFileAsync(
          "yt-dlp",
          [
            "--write-sub", 
            "--write-auto-sub", 
            "--skip-download", 
            "--sub-format", "srt", 
            "--sub-langs", "en", 
            "-o", outputTemplate, 
            videoUrl
          ],
          { timeout: 60000 }
        );
      } else {
        // Extract audio and use Whisper
        const audioFile = path.join(tempDir, "audio.wav");
        await execFileAsync(
          "yt-dlp",
          [
            "-x", 
            "--audio-format", "wav", 
            "--audio-quality", "0", 
            "-o", audioFile, 
            videoUrl
          ],
          { timeout: 120000 }
        );
        
        // Use OpenAI Whisper for transcription
        return await this.transcribeAudio(audioFile);
      }
      
      // Find the downloaded subtitle file
      const files = await fs.readdir(tempDir);
      const srtFile = files.find(file => file.endsWith(".srt"));
      
      if (!srtFile) {
        throw new Error("No subtitle file was generated");
      }

      const srtPath = path.join(tempDir, srtFile);
      const srtContent = await fs.readFile(srtPath, "utf-8");
      
      // Clean up
      await fs.rm(tempDir, { recursive: true, force: true });
      
      return this.parseSrtContent(srtContent);
    } catch (error) {
      // Clean up on error
      await fs.rm(tempDir, { recursive: true, force: true });
      throw new Error(`Failed to extract subtitles: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async transcribeAudio(audioPath: string): Promise<SubtitleEntry[]> {
    // This would use OpenAI Whisper API
    // For now, throwing an error to indicate this needs implementation
    throw new Error("Audio transcription not yet implemented. Please ensure the video has existing subtitles.");
  }

  private parseSrtContent(content: string): SubtitleEntry[] {
    const entries: SubtitleEntry[] = [];
    const blocks = content.trim().split(/\n\s*\n/);

    for (const block of blocks) {
      const lines = block.trim().split("\n");
      if (lines.length < 3) continue;

      const index = parseInt(lines[0]);
      const timeMatch = lines[1].match(/(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})/);
      
      if (!timeMatch) continue;

      const text = lines.slice(2).join(" ").trim();
      
      entries.push({
        index,
        startTime: timeMatch[1],
        endTime: timeMatch[2],
        text,
      });
    }

    return entries;
  }
}

export const youtubeService = new YouTubeService();
