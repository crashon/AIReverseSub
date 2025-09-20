import { SubtitleEntry } from "@shared/schema";

export class SubtitleService {
  generateSrt(subtitles: SubtitleEntry[]): string {
    return subtitles
      .map((subtitle) => {
        return `${subtitle.index}
${subtitle.startTime} --> ${subtitle.endTime}
${subtitle.text}`;
      })
      .join("\n\n");
  }

  generateVtt(subtitles: SubtitleEntry[]): string {
    const header = "WEBVTT\n\n";
    const content = subtitles
      .map((subtitle) => {
        const vttStartTime = subtitle.startTime.replace(",", ".");
        const vttEndTime = subtitle.endTime.replace(",", ".");
        return `${vttStartTime} --> ${vttEndTime}
${subtitle.text}`;
      })
      .join("\n\n");
    
    return header + content;
  }

  generateAss(subtitles: SubtitleEntry[]): string {
    const header = `[Script Info]
Title: AI Reverse Translated Subtitles
ScriptType: v4.00+

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Arial,20,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,2,0,2,10,10,10,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

    const events = subtitles
      .map((subtitle) => {
        const assStartTime = this.srtTimeToAssTime(subtitle.startTime);
        const assEndTime = this.srtTimeToAssTime(subtitle.endTime);
        return `Dialogue: 0,${assStartTime},${assEndTime},Default,,0,0,0,,${subtitle.text}`;
      })
      .join("\n");

    return header + events;
  }

  private srtTimeToAssTime(srtTime: string): string {
    // Convert SRT time (00:00:12,500) to ASS time (0:00:12.50)
    return srtTime.replace(",", ".").replace(/^0/, "");
  }

  parseSrtFile(content: string): SubtitleEntry[] {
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

export const subtitleService = new SubtitleService();
