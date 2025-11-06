// 文件相关常量
export const FILE_CONSTANTS = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_FILE_TYPES: [".pdf", ".docx", ".xlsx"],
  ALLOWED_FILE_TYPES_DISPLAY: "PDF、DOCX、Excel",
};

// 智能体相关常量
export const AGENT_CONSTANTS = {
  STATUS_POLLING_INTERVAL: 2000, // 2秒
  MAX_POLLING_ATTEMPTS: 300, // 10分钟
  STAGES: {
    PREPROCESSING: "preprocessing",
    CONTENT_EXTRACTION: "content_extraction",
    KNOWLEDGE_STORAGE: "knowledge_storage",
    CONTENT_ANALYSIS: "content_analysis",
    TEMPLATE_MATCHING: "template_matching",
    QUALITY_ASSURANCE: "quality_assurance",
  },
};

// API相关常量
export const API_CONSTANTS = {
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
};

// 模板相关常量
export const TEMPLATE_CONSTANTS = {
  ALLOWED_FORMATS: [".json", ".yaml", ".xml"],
  CATEGORIES: [
    { value: "report", label: "报告类" },
    { value: "analysis", label: "分析类" },
    { value: "summary", label: "总结类" },
    { value: "other", label: "其他" },
  ],
};

// 导出格式常量
export const EXPORT_FORMATS = {
  JSON: "json",
  MARKDOWN: "markdown",
  HTML: "html",
} as const;

export type ExportFormat = (typeof EXPORT_FORMATS)[keyof typeof EXPORT_FORMATS];
