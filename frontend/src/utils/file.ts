import type { Document } from "@/types/document";

// 文件大小格式化
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";

  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

// 文件类型验证
export function validateFileType(file: File, allowedTypes: string[]): boolean {
  const fileExtension = file.name.split(".").pop()?.toLowerCase();
  return allowedTypes.includes(`.${fileExtension}`);
}

// 文件大小验证
export function validateFileSize(file: File, maxSize: number): boolean {
  return file.size <= maxSize;
}

// 获取文件图标
export function getFileIcon(fileType: Document["type"]): string {
  const icons = {
    pdf: "DocumentPdf",
    docx: "DocumentWord",
    xlsx: "DocumentExcel",
  };
  return icons[fileType] || "Document";
}

// 获取文件类型显示名称
export function getFileTypeDisplayName(fileType: Document["type"]): string {
  const names = {
    pdf: "PDF 文档",
    docx: "Word 文档",
    xlsx: "Excel 表格",
  };
  return names[fileType] || "未知文件";
}

// 生成文件ID
export function generateFileId(): string {
  return `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// 下载文件
export function downloadFile(
  content: string,
  filename: string,
  type: string = "text/plain"
) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
