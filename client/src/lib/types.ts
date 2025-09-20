export interface TranslationJobRequest {
  sourceUrl?: string;
  sourceLanguage: string;
  intermediateLanguage: string;
  targetLanguage: string;
  toneStyle: string;
  customTone?: string;
}

export interface PipelineStep {
  id: string;
  title: string;
  description: string;
  icon: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
}

export interface LanguageOption {
  code: string;
  name: string;
}

export interface ToneOption {
  id: string;
  name: string;
  description: string;
  icon: string;
}
