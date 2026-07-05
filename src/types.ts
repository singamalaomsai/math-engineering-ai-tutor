export interface CorePrinciple {
  name: string;
  description: string;
}

export interface SolutionStep {
  stepNumber: number;
  title: string;
  formula: string;
  explanation: string;
}

export interface AnalysisResult {
  title: string;
  category: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced" | string;
  transcription: string;
  corePrinciples: CorePrinciple[];
  steps: SolutionStep[];
  summary: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: Date;
}

export interface PresetExample {
  id: string;
  title: string;
  category: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  imageUrl: string;
  transcription: string;
  result: AnalysisResult;
}
