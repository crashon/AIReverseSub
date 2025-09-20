import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Palette, MessageCircle, Book, Ghost, Laugh } from "lucide-react";
import { cn } from "@/lib/utils";
import { TONE_STYLES } from "@shared/schema";

interface ToneAdjustmentProps {
  selectedTone: string;
  customTone: string;
  onToneChange: (tone: string) => void;
  onCustomToneChange: (customTone: string) => void;
}

const toneOptions = [
  {
    id: "conversational",
    name: TONE_STYLES.conversational,
    description: "일상 대화 톤으로 변환",
    icon: MessageCircle,
  },
  {
    id: "documentary",
    name: TONE_STYLES.documentary,
    description: "교육적이고 설명적인 톤",
    icon: Book,
  },
  {
    id: "horror",
    name: TONE_STYLES.horror,
    description: "긴장감 있는 분위기",
    icon: Ghost,
  },
  {
    id: "humorous",
    name: TONE_STYLES.humorous,
    description: "재미있고 가벼운 톤",
    icon: Laugh,
  },
];

export function ToneAdjustment({ 
  selectedTone, 
  customTone, 
  onToneChange, 
  onCustomToneChange 
}: ToneAdjustmentProps) {
  return (
    <Card className="p-6 bg-card border border-border">
      <h2 className="text-xl font-semibold text-card-foreground mb-4 flex items-center">
        <Palette className="mr-2 text-primary" />
        톤 및 스타일 설정
      </h2>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {toneOptions.map((option) => {
          const Icon = option.icon;
          const isSelected = selectedTone === option.id;
          
          return (
            <div
              key={option.id}
              className={cn(
                "border rounded-lg p-4 cursor-pointer transition-all duration-200",
                isSelected 
                  ? "border-primary bg-primary/5" 
                  : "border-border hover:border-primary"
              )}
              onClick={() => onToneChange(option.id)}
              data-testid={`tone-option-${option.id}`}
            >
              <div className="text-center">
                <div className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3",
                  isSelected 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-secondary text-secondary-foreground"
                )}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-medium text-card-foreground mb-1">{option.name}</h3>
                <p className="text-sm text-muted-foreground">{option.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div>
        <Label className="text-sm font-medium text-card-foreground mb-2">커스텀 톤 설정</Label>
        <Textarea
          placeholder="원하는 톤이나 스타일을 설명해주세요. 예: '젊은 세대가 좋아할 만한 친근하고 캐주얼한 톤으로 번역해줘'"
          value={customTone}
          onChange={(e) => onCustomToneChange(e.target.value)}
          className="resize-none"
          rows={3}
          data-testid="textarea-custom-tone"
        />
      </div>
    </Card>
  );
}
