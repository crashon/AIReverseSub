import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Settings, Download, ArrowRight, ArrowLeft, Wand2, CheckCircle, Clock, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { PipelineStep } from "@/lib/types";

interface TranslationPipelineProps {
  currentStep: number;
  progress: number;
  steps: PipelineStep[];
}

export function TranslationPipeline({ currentStep, progress, steps }: TranslationPipelineProps) {
  const getStepIcon = (iconName: string) => {
    const icons = {
      extract: Download,
      "arrow-right": ArrowRight,
      "arrow-left": ArrowLeft,
      magic: Wand2,
    };
    const Icon = icons[iconName as keyof typeof icons] || Download;
    return <Icon className="text-lg" />;
  };

  const getStatusBadge = (status: PipelineStep['status']) => {
    const statusConfig = {
      completed: { icon: CheckCircle, text: "완료", variant: "default" as const, className: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" },
      processing: { icon: Loader2, text: "진행중", variant: "default" as const, className: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200" },
      pending: { icon: Clock, text: "대기중", variant: "secondary" as const, className: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200" },
      failed: { icon: Clock, text: "실패", variant: "destructive" as const, className: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200" },
    };

    const config = statusConfig[status];
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className={cn("text-xs", config.className)}>
        <Icon className={cn("mr-1 h-3 w-3", status === "processing" && "animate-spin")} />
        {config.text}
      </Badge>
    );
  };

  return (
    <Card className="p-6 bg-card border border-border">
      <h2 className="text-xl font-semibold text-card-foreground mb-4 flex items-center">
        <Settings className="mr-2 text-primary" />
        번역 파이프라인
      </h2>
      
      <div className="relative">
        {/* Progress Bar */}
        <div className="w-full bg-muted rounded-full h-2 mb-6">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
            data-testid="progress-bar"
          />
        </div>

        {/* Pipeline Steps */}
        <div className="grid md:grid-cols-4 gap-4">
          {steps.map((step, index) => {
            const isActive = index <= currentStep;
            const isCurrent = index === currentStep;
            
            return (
              <div
                key={step.id}
                className={cn(
                  "rounded-lg p-4 text-center border transition-all duration-300",
                  isActive 
                    ? "bg-secondary border-border" 
                    : "bg-muted border-border",
                  isCurrent && "scale-105 shadow-lg"
                )}
                data-testid={`pipeline-step-${step.id}`}
              >
                <div className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3",
                  isActive 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-muted-foreground text-background"
                )}>
                  {getStepIcon(step.icon)}
                </div>
                <h3 className={cn(
                  "font-medium mb-1",
                  isActive ? "text-secondary-foreground" : "text-muted-foreground"
                )}>
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-2">{step.description}</p>
                <div className="mt-2">
                  {getStatusBadge(step.status)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
