import OpenAI from "openai";
import { SubtitleEntry } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export class TranslationService {
  async translateSubtitles(
    subtitles: SubtitleEntry[],
    sourceLanguage: string,
    targetLanguage: string,
    intermediateLanguage?: string
  ): Promise<SubtitleEntry[]> {
    const batchSize = 10; // Process subtitles in batches
    const translatedSubtitles: SubtitleEntry[] = [];

    for (let i = 0; i < subtitles.length; i += batchSize) {
      const batch = subtitles.slice(i, i + batchSize);
      const batchTexts = batch.map(sub => sub.text);

      let translatedTexts: string[];

      if (intermediateLanguage && intermediateLanguage !== targetLanguage) {
        // Two-step translation: source → intermediate → target
        const intermediateTexts = await this.batchTranslate(
          batchTexts,
          sourceLanguage,
          intermediateLanguage
        );
        translatedTexts = await this.batchTranslate(
          intermediateTexts,
          intermediateLanguage,
          targetLanguage
        );
      } else {
        // Direct translation
        translatedTexts = await this.batchTranslate(
          batchTexts,
          sourceLanguage,
          targetLanguage
        );
      }

      // Combine with timing information
      for (let j = 0; j < batch.length; j++) {
        translatedSubtitles.push({
          ...batch[j],
          text: translatedTexts[j] || batch[j].text,
        });
      }
    }

    return translatedSubtitles;
  }

  private async batchTranslate(
    texts: string[],
    fromLanguage: string,
    toLanguage: string
  ): Promise<string[]> {
    const prompt = `Translate the following subtitle texts from ${fromLanguage} to ${toLanguage}. 
Maintain the timing and context appropriate for subtitles. Return the translations as a JSON array of strings in the same order.

Texts to translate:
${texts.map((text, i) => `${i + 1}. ${text}`).join('\n')}

Respond with JSON in this format: { "translations": ["text1", "text2", ...] }`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are a professional subtitle translator. Provide accurate, natural translations that work well as subtitles."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content!);
      return result.translations || texts;
    } catch (error) {
      console.error("Translation error:", error);
      return texts; // Return original texts if translation fails
    }
  }

  async adjustTone(
    subtitles: SubtitleEntry[],
    toneStyle: string,
    customTone?: string
  ): Promise<SubtitleEntry[]> {
    const toneInstructions = this.getToneInstructions(toneStyle, customTone);
    const batchSize = 10;
    const adjustedSubtitles: SubtitleEntry[] = [];

    for (let i = 0; i < subtitles.length; i += batchSize) {
      const batch = subtitles.slice(i, i + batchSize);
      const batchTexts = batch.map(sub => sub.text);

      const adjustedTexts = await this.batchAdjustTone(batchTexts, toneInstructions);

      for (let j = 0; j < batch.length; j++) {
        adjustedSubtitles.push({
          ...batch[j],
          text: adjustedTexts[j] || batch[j].text,
        });
      }
    }

    return adjustedSubtitles;
  }

  private getToneInstructions(toneStyle: string, customTone?: string): string {
    const toneMap = {
      conversational: "자연스럽고 친근한 일상 대화체로 조정해주세요. 격식보다는 편안한 톤을 사용하세요.",
      documentary: "교육적이고 설명적인 다큐멘터리 톤으로 조정해주세요. 정보 전달에 중점을 둔 명확한 표현을 사용하세요.",
      horror: "긴장감과 공포감을 조성하는 톤으로 조정해주세요. 분위기를 살릴 수 있는 표현을 사용하세요.",
      humorous: "재미있고 가벼운 유머러스한 톤으로 조정해주세요. 웃음을 유발할 수 있는 표현을 사용하세요.",
      custom: customTone || "자연스러운 톤으로 조정해주세요.",
    };

    return toneMap[toneStyle as keyof typeof toneMap] || toneMap.custom;
  }

  private async batchAdjustTone(texts: string[], toneInstructions: string): Promise<string[]> {
    const prompt = `다음 자막 텍스트들을 지정된 톤과 스타일로 조정해주세요.

톤 지침: ${toneInstructions}

조정할 텍스트들:
${texts.map((text, i) => `${i + 1}. ${text}`).join('\n')}

자막의 의미와 타이밍을 유지하면서 톤만 조정해주세요. JSON 배열 형태로 같은 순서로 반환해주세요.

Respond with JSON in this format: { "adjusted": ["text1", "text2", ...] }`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are a professional subtitle editor specializing in tone adjustment for Korean content."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content!);
      return result.adjusted || texts;
    } catch (error) {
      console.error("Tone adjustment error:", error);
      return texts;
    }
  }
}

export const translationService = new TranslationService();
