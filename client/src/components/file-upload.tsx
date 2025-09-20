import { useCallback, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, Link as LinkIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onYouTubeUrl: (url: string) => void;
  onFileUpload: (file: File) => void;
  isProcessing?: boolean;
}

export function FileUpload({ onYouTubeUrl, onFileUpload, isProcessing }: FileUploadProps) {
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);

  const handleUrlSubmit = () => {
    if (youtubeUrl.trim()) {
      onYouTubeUrl(youtubeUrl.trim());
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    const validFile = files.find(file => 
      file.type.includes("video") || 
      file.name.endsWith(".srt") || 
      file.name.endsWith(".vtt")
    );
    
    if (validFile) {
      onFileUpload(validFile);
    }
  }, [onFileUpload]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };

  return (
    <Card className="p-6 bg-card border border-border">
      <h2 className="text-xl font-semibold text-card-foreground mb-4 flex items-center">
        <Upload className="mr-2 text-primary" />
        소스 입력
      </h2>
      
      <div className="grid md:grid-cols-2 gap-6">
        {/* YouTube URL Input */}
        <div>
          <Label className="text-sm font-medium text-card-foreground mb-2">YouTube URL</Label>
          <div className="relative">
            <Input
              type="url"
              placeholder="https://youtube.com/watch?v=..."
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              className="pl-10"
              data-testid="input-youtube-url"
            />
            <LinkIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          </div>
          <Button 
            onClick={handleUrlSubmit}
            disabled={!youtubeUrl.trim() || isProcessing}
            className="mt-2 w-full"
            data-testid="button-extract-subtitles"
          >
            <Upload className="mr-2 h-4 w-4" />
            자막 추출
          </Button>
        </div>

        {/* File Upload */}
        <div>
          <Label className="text-sm font-medium text-card-foreground mb-2">파일 업로드</Label>
          <div
            className={cn(
              "border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors",
              isDragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary"
            )}
            onDrop={handleDrop}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onClick={() => document.getElementById("file-input")?.click()}
            data-testid="dropzone-file-upload"
          >
            <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground mb-2">비디오 파일 또는 SRT 자막 파일을 끌어다 놓으세요</p>
            <p className="text-sm text-muted-foreground">MP4, SRT, VTT 지원</p>
            <Input
              id="file-input"
              type="file"
              className="hidden"
              accept=".mp4,.srt,.vtt"
              onChange={handleFileSelect}
              data-testid="input-file-upload"
            />
          </div>
        </div>
      </div>
    </Card>
  );
}
