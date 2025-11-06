export type AgentStatus =
  | "idle"
  | "processing"
  | "extracting"
  | "analyzing"
  | "matching"
  | "generating"
  | "completed"
  | "failed";

export interface AgentProgress {
  currentStep: number;
  totalSteps: number;
  currentStage: string;
  stageProgress: number;
  estimatedTime?: number;
  details?: AgentStageDetails;
}

export interface AgentStageDetails {
  agentName: string;
  stageName: string;
  status: "running" | "completed" | "failed";
  startTime: string;
  endTime?: string;
  logs: AgentLog[];
}

export interface AgentLog {
  timestamp: string;
  level: "info" | "warning" | "error" | "debug";
  message: string;
  agent: string;
  stage: string;
}

export interface AgentStatusResponse {
  status: AgentStatus;
  progress: AgentProgress;
  currentDocument?: string;
  activeAgents: string[];
}
