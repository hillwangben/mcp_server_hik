export interface Template {
  id: string;
  name: string;
  description: string;
  type: "predefined" | "custom";
  category: string;
  format: "json" | "yaml" | "xml";
  structure: TemplateStructure;
  createdAt: string;
  updatedAt: string;
  confidence?: number;
}

export interface TemplateStructure {
  fields: TemplateField[];
  sections: TemplateSection[];
  metadata: Record<string, any>;
}

export interface TemplateField {
  name: string;
  type: "text" | "number" | "date" | "boolean" | "array";
  required: boolean;
  description: string;
  validation?: ValidationRule;
}

export interface ValidationRule {
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  min?: number;
  max?: number;
}

export interface TemplateSection {
  name: string;
  description: string;
  fields: string[];
  required: boolean;
}

export interface TemplateMatch {
  templateId: string;
  templateName: string;
  confidence: number;
  matchedFields: string[];
  missingFields: string[];
  score: number;
}

export interface TemplateUpload {
  file: File;
  name: string;
  description: string;
  category: string;
}
