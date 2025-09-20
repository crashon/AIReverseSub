import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Download, Video, Share2 } from "lucide-react";

interface ExportSectionProps {
  jobId: string;
  onDownload: (format: string, options: ExportOptions) => void;
  isProcessing?: boolean;
}

interface ExportOptions {
  includeTimestamps: boolean;
  includeMetadata: boolean;
  dualSubtitles: boolean;
}

export function ExportSection({ jobId, onDownload, isProcessing }: ExportSectionProps) {
  const [selectedFormat, setSelectedFormat] = useState("srt");
  const [options, setOptions] = useState<ExportOptions>({
    includeTimestamps: true,
    includeMetadata: false,
    dualSubtitles: false,
  });

  const handleDownload = () => {
    onDownload(selectedFormat, options);
  };

  const handleOptionChange = (key: keyof ExportOptions, value: boolean) => {
    setOptions(prev => ({ ...prev, [key]: value }));
  };

  return (
    <Card className="p-6 bg-card border border-border">
      <h2 className="text-xl font-semibold text-card-foreground mb-4 flex items-center">
        <Download className="mr-2 text-primary" />
        출력 및 다운로드
      </h2>
      
      <div className="grid md:grid-cols-2 gap-6">
        {/* Export Format Selection */}
        <div>
          <h3 className="font-medium text-card-foreground mb-3">내보내기 형식</h3>
          <RadioGroup 
            value={selectedFormat} 
            onValueChange={setSelectedFormat}
            data-testid="radiogroup-export-format"
          >
            <div className="flex items-center space-x-3">
              <RadioGroupItem value="srt" id="srt" />
              <Label htmlFor="srt" className="cursor-pointer">
                <div>
                  <span className="font-medium text-card-foreground">SRT (SubRip)</span>
                  <p className="text-sm text-muted-foreground">가장 널리 사용되는 자막 형식</p>
                </div>
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <RadioGroupItem value="vtt" id="vtt" />
              <Label htmlFor="vtt" className="cursor-pointer">
                <div>
                  <span className="font-medium text-card-foreground">VTT (WebVTT)</span>
                  <p className="text-sm text-muted-foreground">웹 브라우저 호환 형식</p>
                </div>
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <RadioGroupItem value="ass" id="ass" />
              <Label htmlFor="ass" className="cursor-pointer">
                <div>
                  <span className="font-medium text-card-foreground">ASS (Advanced SSA)</span>
                  <p className="text-sm text-muted-foreground">고급 스타일링 지원</p>
                </div>
              </Label>
            </div>
          </RadioGroup>
        </div>

        {/* Additional Options */}
        <div>
          <h3 className="font-medium text-card-foreground mb-3">추가 옵션</h3>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <Checkbox
                id="timestamps"
                checked={options.includeTimestamps}
                onCheckedChange={(checked) => handleOptionChange('includeTimestamps', !!checked)}
                data-testid="checkbox-include-timestamps"
              />
              <Label htmlFor="timestamps" className="text-card-foreground cursor-pointer">
                타임스탬프 포함
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <Checkbox
                id="metadata"
                checked={options.includeMetadata}
                onCheckedChange={(checked) => handleOptionChange('includeMetadata', !!checked)}
                data-testid="checkbox-include-metadata"
              />
              <Label htmlFor="metadata" className="text-card-foreground cursor-pointer">
                번역 과정 메타데이터 포함
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <Checkbox
                id="dual-subtitles"
                checked={options.dualSubtitles}
                onCheckedChange={(checked) => handleOptionChange('dualSubtitles', !!checked)}
                data-testid="checkbox-dual-subtitles"
              />
              <Label htmlFor="dual-subtitles" className="text-card-foreground cursor-pointer">
                원본 자막과 함께 이중 자막으로 생성
              </Label>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-4">
        <Button
          onClick={handleDownload}
          disabled={!jobId || isProcessing}
          className="bg-green-600 hover:bg-green-700 text-white"
          data-testid="button-download-subtitles"
        >
          <Download className="mr-2 h-4 w-4" />
          자막 파일 다운로드
        </Button>
        <Button 
          variant="secondary"
          disabled={isProcessing}
          data-testid="button-embed-video"
        >
          <Video className="mr-2 h-4 w-4" />
          영상에 자막 합성
        </Button>
        <Button 
          variant="outline"
          disabled={isProcessing}
          data-testid="button-share-link"
        >
          <Share2 className="mr-2 h-4 w-4" />
          공유
        </Button>
      </div>
    </Card>
  );
}
