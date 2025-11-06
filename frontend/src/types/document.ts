export interface Document {
  id: string;
  name: string;
  size: number;
  type: "pdf" | "docx" | "xlsx";
  status: DocumentStatus;
  progress: number;
  uploadedAt: string;
  createdAt: string;
  updatedAt: string;
  result?: DocumentResult;
}

export type DocumentStatus =
  | "uploading"
  | "uploaded"
  | "processing"
  | "completed"
  | "failed";

export interface DocumentResult {
  extractedText: string;
  tables: TableData[];
  images: ImageData[];
  structure: DocumentStructure;
  semanticAnalysis: SemanticAnalysis;
  templateMatches: any[]; // TemplateMatch[]
  knowledgeReferences: any[]; // KnowledgeReference[]
}

export interface TableData {
  id: string;
  rows: string[][];
  headers: string[];
  metadata: Record<string, any>;
}

export interface ImageData {
  id: string;
  description: string;
  extractedText?: string;
}

export interface DocumentStructure {
  sections: Section[];
  headings: Heading[];
  paragraphs: number;
  pages: number;
}

export interface Section {
  id: string;
  title: string;
  level: number;
  content: string;
}

export interface Heading {
  id: string;
  text: string;
  level: number;
}

export interface SemanticAnalysis {
  keywords: Keyword[];
  entities: Entity[];
  summary: string;
  sentiment: "positive" | "negative" | "neutral";
}

export interface Keyword {
  text: string;
  score: number;
  frequency: number;
}

export interface Entity {
  text: string;
  type: string;
  confidence: number;
}

export interface UploadProgress {
  documentId: string;
  progress: number;
  status: "uploading" | "processing" | "completed" | "failed";
  currentStage?: string;
  estimatedTime?: number;
}
