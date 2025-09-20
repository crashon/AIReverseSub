import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Globe } from "lucide-react";
import { SUPPORTED_LANGUAGES } from "@shared/schema";

interface LanguageSelectorProps {
  sourceLanguage: string;
  intermediateLanguage: string;
  targetLanguage: string;
  onSourceLanguageChange: (language: string) => void;
  onIntermediateLanguageChange: (language: string) => void;
  onTargetLanguageChange: (language: string) => void;
}

const languages = Object.entries(SUPPORTED_LANGUAGES).map(([code, name]) => ({
  code,
  name,
}));

export function LanguageSelector({
  sourceLanguage,
  intermediateLanguage,
  targetLanguage,
  onSourceLanguageChange,
  onIntermediateLanguageChange,
  onTargetLanguageChange,
}: LanguageSelectorProps) {
  return (
    <Card className="p-6 bg-card border border-border">
      <h2 className="text-xl font-semibold text-card-foreground mb-4 flex items-center">
        <Globe className="mr-2 text-primary" />
        언어 설정
      </h2>
      
      <div className="grid md:grid-cols-3 gap-6">
        <div>
          <Label className="text-sm font-medium text-card-foreground mb-2">원본 언어</Label>
          <Select value={sourceLanguage} onValueChange={onSourceLanguageChange}>
            <SelectTrigger data-testid="select-source-language">
              <SelectValue placeholder="원본 언어 선택" />
            </SelectTrigger>
            <SelectContent>
              {languages.map((lang) => (
                <SelectItem key={lang.code} value={lang.code}>
                  {lang.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-sm font-medium text-card-foreground mb-2">중간 언어</Label>
          <Select value={intermediateLanguage} onValueChange={onIntermediateLanguageChange}>
            <SelectTrigger data-testid="select-intermediate-language">
              <SelectValue placeholder="중간 언어 선택" />
            </SelectTrigger>
            <SelectContent>
              {languages.map((lang) => (
                <SelectItem key={lang.code} value={lang.code}>
                  {lang.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-sm font-medium text-card-foreground mb-2">목표 언어</Label>
          <Select value={targetLanguage} onValueChange={onTargetLanguageChange}>
            <SelectTrigger data-testid="select-target-language">
              <SelectValue placeholder="목표 언어 선택" />
            </SelectTrigger>
            <SelectContent>
              {languages.map((lang) => (
                <SelectItem key={lang.code} value={lang.code}>
                  {lang.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </Card>
  );
}
