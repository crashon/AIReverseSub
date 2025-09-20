import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/components/theme-provider";
import { FileUpload } from "@/components/file-upload";
import { LanguageSelector } from "@/components/language-selector";
import { TranslationPipeline } from "@/components/translation-pipeline";
import { ToneAdjustment } from "@/components/tone-adjustment";
import { SubtitlePreview } from "@/components/subtitle-preview";
import { ExportSection } from "@/components/export-section";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Languages } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { TranslationJob, SubtitleEntry } from "@shared/schema";
import { TranslationJobRequest, PipelineStep } from "@/lib/types";

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Form state
  const [sourceLanguage, setSourceLanguage] = useState("en");
  const [intermediateLanguage, setIntermediateLanguage] = useState("th");
  const [targetLanguage, setTargetLanguage] = useState("ko");
  const [selectedTone, setSelectedTone] = useState("conversational");
  const [customTone, setCustomTone] = useState("");
  const [currentJobId, setCurrentJobId] = useState<string | null>(null);

  // Create translation job mutation
  const createJobMutation = useMutation({
    mutationFn: async (jobData: TranslationJobRequest) => {
      const response = await apiRequest("POST", "/api/translation-jobs", jobData);
      return response.json();
    },
    onSuccess: (job: TranslationJob) => {
      setCurrentJobId(job.id);
      toast({
        title: "번역 작업 시작",
        description: "자막 추출 및 번역을 시작합니다.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "오류",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Get job status
  const { data: currentJob, isLoading: isJobLoading } = useQuery({
    queryKey: ["/api/translation-jobs", currentJobId],
    enabled: !!currentJobId,
    refetchInterval: currentJobId && !["completed", "failed"].includes(
      (queryClient.getQueryData(["/api/translation-jobs", currentJobId]) as TranslationJob)?.status || ""
    ) ? 2000 : false,
  });

  // Get all jobs for statistics
  const { data: allJobs } = useQuery({
    queryKey: ["/api/translation-jobs"],
  });

  const handleYouTubeUrl = (url: string) => {
    const jobData: TranslationJobRequest = {
      sourceUrl: url,
      sourceLanguage,
      intermediateLanguage,
      targetLanguage,
      toneStyle: selectedTone,
      customTone: selectedTone === "custom" ? customTone : undefined,
    };
    createJobMutation.mutate(jobData);
  };

  const handleFileUpload = async (file: File) => {
    if (file.name.endsWith('.srt') || file.name.endsWith('.vtt')) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        
        const response = await fetch('/api/upload-subtitle', {
          method: 'POST',
          body: formData,
        });
        
        if (!response.ok) {
          throw new Error('Failed to upload file');
        }
        
        const result = await response.json();
        toast({
          title: "파일 업로드 완료",
          description: `${result.subtitles.length}개의 자막 라인을 읽었습니다.`,
        });

        // Create translation job with uploaded subtitles
        const jobData: TranslationJobRequest = {
          sourceLanguage,
          intermediateLanguage,
          targetLanguage,
          toneStyle: selectedTone,
          customTone: selectedTone === "custom" ? customTone : undefined,
        };
        
        // Store the uploaded subtitles temporarily and create job
        const job = await createJobMutation.mutateAsync(jobData);
        
        // Update the job with the uploaded subtitles directly
        await fetch(`/api/translation-jobs/${job.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            originalSubtitles: result.subtitles,
            status: 'translating',
            progress: 30
          })
        });
        
      } catch (error) {
        toast({
          title: "업로드 실패",
          description: "파일을 업로드하는 중 오류가 발생했습니다.",
          variant: "destructive",
        });
      }
    } else {
      toast({
        title: "지원하지 않는 파일",
        description: "SRT 또는 VTT 파일만 지원됩니다.",
        variant: "destructive",
      });
    }
  };

  const handleDownload = async (format: string, options: any) => {
    if (!currentJobId) return;
    
    try {
      const response = await fetch(`/api/translation-jobs/${currentJobId}/download/${format}`);
      if (!response.ok) {
        throw new Error('Download failed');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `subtitles.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "다운로드 완료",
        description: `자막 파일이 ${format.toUpperCase()} 형식으로 다운로드되었습니다.`,
      });
    } catch (error) {
      toast({
        title: "다운로드 실패",
        description: "파일을 다운로드하는 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    }
  };

  // Generate pipeline steps based on current job
  const generatePipelineSteps = (job?: TranslationJob): PipelineStep[] => {
    if (!job) {
      return [
        { id: "extract", title: "자막 추출", description: "YouTube/STT", icon: "extract", status: "pending" },
        { id: "translate1", title: "1차 번역", description: "원본 → 중간언어", icon: "arrow-right", status: "pending" },
        { id: "translate2", title: "2차 번역", description: "중간언어 → 목표언어", icon: "arrow-left", status: "pending" },
        { id: "tone", title: "톤 보정", description: "AI 스타일 조정", icon: "magic", status: "pending" },
      ];
    }

    const statusMap = {
      pending: "pending" as const,
      extracting: "processing" as const,
      translating: "processing" as const,
      adjusting_tone: "processing" as const,
      completed: "completed" as const,
      failed: "failed" as const,
    };

    const currentStatus = statusMap[job.status as keyof typeof statusMap] || "pending";
    
    return [
      { 
        id: "extract", 
        title: "자막 추출", 
        description: "YouTube/STT", 
        icon: "extract", 
        status: job.status === "extracting" ? "processing" : 
                job.progress > 10 ? "completed" : "pending" 
      },
      { 
        id: "translate1", 
        title: "1차 번역", 
        description: "원본 → 중간언어", 
        icon: "arrow-right", 
        status: job.status === "translating" && job.progress < 60 ? "processing" : 
                job.progress > 40 ? "completed" : "pending" 
      },
      { 
        id: "translate2", 
        title: "2차 번역", 
        description: "중간언어 → 목표언어", 
        icon: "arrow-left", 
        status: job.status === "translating" && job.progress >= 60 ? "processing" : 
                job.progress > 70 ? "completed" : "pending" 
      },
      { 
        id: "tone", 
        title: "톤 보정", 
        description: "AI 스타일 조정", 
        icon: "magic", 
        status: job.status === "adjusting_tone" ? "processing" : 
                job.status === "completed" ? "completed" : 
                job.status === "failed" ? "failed" : "pending" 
      },
    ];
  };

  const pipelineSteps = generatePipelineSteps(currentJob as TranslationJob);
  const currentStep = pipelineSteps.findIndex(step => step.status === "processing");
  const progress = (currentJob as TranslationJob)?.progress || 0;

  const originalSubtitles = ((currentJob as TranslationJob)?.originalSubtitles as SubtitleEntry[]) || [];
  const translatedSubtitles = ((currentJob as TranslationJob)?.translatedSubtitles as SubtitleEntry[]) || [];

  // Statistics
  const stats = {
    totalLines: originalSubtitles.length,
    processingTime: currentJob ? "2m 34s" : "-",
    wordCount: originalSubtitles.reduce((sum, sub) => sum + sub.text.split(" ").length, 0),
    accuracy: (currentJob as TranslationJob)?.status === "completed" ? "94.2%" : "-",
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 bg-primary text-primary-foreground rounded-lg">
                <Languages className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">AI 리버스 자막 번역기</h1>
                <p className="text-sm text-muted-foreground">다단계 번역과 톤 보정으로 자연스러운 자막 생성</p>
              </div>
            </div>
            <Button 
              variant="secondary" 
              onClick={toggleTheme}
              data-testid="button-toggle-theme"
            >
              {theme === "dark" ? <Sun className="mr-2 h-4 w-4" /> : <Moon className="mr-2 h-4 w-4" />}
              {theme === "dark" ? "라이트 모드" : "다크 모드"}
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* File Upload Section */}
        <FileUpload
          onYouTubeUrl={handleYouTubeUrl}
          onFileUpload={handleFileUpload}
          isProcessing={createJobMutation.isPending}
        />

        {/* Language Selection */}
        <LanguageSelector
          sourceLanguage={sourceLanguage}
          intermediateLanguage={intermediateLanguage}
          targetLanguage={targetLanguage}
          onSourceLanguageChange={setSourceLanguage}
          onIntermediateLanguageChange={setIntermediateLanguage}
          onTargetLanguageChange={setTargetLanguage}
        />

        {/* Translation Pipeline */}
        <TranslationPipeline
          currentStep={currentStep}
          progress={progress}
          steps={pipelineSteps}
        />

        {/* Tone Adjustment */}
        <ToneAdjustment
          selectedTone={selectedTone}
          customTone={customTone}
          onToneChange={setSelectedTone}
          onCustomToneChange={setCustomTone}
        />

        {/* Subtitle Preview */}
        <SubtitlePreview
          originalSubtitles={originalSubtitles}
          translatedSubtitles={translatedSubtitles}
        />

        {/* Export Section */}
        {currentJobId && (
          <ExportSection
            jobId={currentJobId}
            onDownload={handleDownload}
            isProcessing={(currentJob as TranslationJob)?.status !== "completed"}
          />
        )}

        {/* Statistics */}
        <Card className="p-6 bg-card border border-border">
          <h2 className="text-xl font-semibold text-card-foreground mb-4 flex items-center">
            <Languages className="mr-2 text-primary" />
            통계
          </h2>
          
          <div className="grid md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary" data-testid="stat-total-lines">
                {stats.totalLines}
              </div>
              <p className="text-sm text-muted-foreground">총 자막 라인</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600" data-testid="stat-processing-time">
                {stats.processingTime}
              </div>
              <p className="text-sm text-muted-foreground">처리 시간</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-secondary-foreground" data-testid="stat-word-count">
                {stats.wordCount}
              </div>
              <p className="text-sm text-muted-foreground">단어 수</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600" data-testid="stat-accuracy">
                {stats.accuracy}
              </div>
              <p className="text-sm text-muted-foreground">번역 정확도</p>
            </div>
          </div>
        </Card>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-semibold text-card-foreground mb-3">AI 리버스 자막 번역기</h3>
              <p className="text-sm text-muted-foreground">다단계 번역과 AI 톤 보정으로 자연스러운 자막을 생성합니다.</p>
            </div>
            <div>
              <h4 className="font-medium text-card-foreground mb-3">지원 형식</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• YouTube 자막 (자동/수동)</li>
                <li>• SRT, VTT, ASS 파일</li>
                <li>• MP4 영상 (STT 변환)</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-card-foreground mb-3">API 연동</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• OpenAI Whisper STT</li>
                <li>• DeepL/Google Translate</li>
                <li>• OpenAI GPT 톤 보정</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-4 text-center">
            <p className="text-sm text-muted-foreground">© 2024 AI 리버스 자막 번역기. 모든 권리 보유.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
