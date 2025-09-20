import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Eye, RotateCcw, Play } from "lucide-react";
import { SubtitleEntry } from "@shared/schema";
import { cn } from "@/lib/utils";

interface SubtitlePreviewProps {
  originalSubtitles: SubtitleEntry[];
  translatedSubtitles: SubtitleEntry[];
  currentTime?: number;
}

export function SubtitlePreview({ 
  originalSubtitles, 
  translatedSubtitles, 
  currentTime = 0 
}: SubtitlePreviewProps) {
  const getCurrentSubtitleIndex = (subtitles: SubtitleEntry[], time: number) => {
    return subtitles.findIndex(sub => {
      const startTime = parseTimeToSeconds(sub.startTime);
      const endTime = parseTimeToSeconds(sub.endTime);
      return time >= startTime && time <= endTime;
    });
  };

  const parseTimeToSeconds = (timeStr: string): number => {
    const [time, ms] = timeStr.split(',');
    const [hours, minutes, seconds] = time.split(':').map(Number);
    return hours * 3600 + minutes * 60 + seconds + (parseInt(ms) / 1000);
  };

  const currentOriginalIndex = getCurrentSubtitleIndex(originalSubtitles, currentTime);
  const currentTranslatedIndex = getCurrentSubtitleIndex(translatedSubtitles, currentTime);

  const renderSubtitleList = (
    subtitles: SubtitleEntry[], 
    currentIndex: number,
    testIdPrefix: string
  ) => (
    <ScrollArea className="h-64">
      <div className="space-y-2 p-2">
        {subtitles.length === 0 ? (
          <div className="text-center text-muted-foreground py-8" data-testid={`${testIdPrefix}-empty-state`}>
            자막이 없습니다
          </div>
        ) : (
          subtitles.map((subtitle, index) => (
            <div
              key={subtitle.index}
              className={cn(
                "p-3 rounded border",
                index === currentIndex 
                  ? "bg-primary/10 border-primary" 
                  : "bg-background border-border"
              )}
              data-testid={`${testIdPrefix}-subtitle-${index}`}
            >
              <div className="text-xs text-muted-foreground mb-1">
                {subtitle.startTime} → {subtitle.endTime}
              </div>
              <p className="text-sm text-foreground">{subtitle.text}</p>
            </div>
          ))
        )}
      </div>
    </ScrollArea>
  );

  return (
    <Card className="p-6 bg-card border border-border">
      <h2 className="text-xl font-semibold text-card-foreground mb-4 flex items-center">
        <Eye className="mr-2 text-primary" />
        미리보기
      </h2>
      
      <div className="grid md:grid-cols-2 gap-6">
        {/* Original Subtitles */}
        <div>
          <h3 className="font-medium text-card-foreground mb-3 flex items-center">
            <span className="w-3 h-3 bg-red-500 rounded-full mr-2"></span>
            원본 자막
          </h3>
          <div className="bg-muted rounded-md">
            {renderSubtitleList(originalSubtitles, currentOriginalIndex, "original")}
          </div>
        </div>

        {/* Translated Subtitles */}
        <div>
          <h3 className="font-medium text-card-foreground mb-3 flex items-center">
            <span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
            번역된 자막
          </h3>
          <div className="bg-muted rounded-md">
            {renderSubtitleList(translatedSubtitles, currentTranslatedIndex, "translated")}
          </div>
        </div>
      </div>

      <div className="mt-4 flex justify-center space-x-4">
        <Button 
          variant="secondary"
          data-testid="button-sync-preview"
        >
          <RotateCcw className="mr-2 h-4 w-4" />
          미리보기 동기화
        </Button>
        <Button data-testid="button-play-preview">
          <Play className="mr-2 h-4 w-4" />
          재생
        </Button>
      </div>
    </Card>
  );
}
