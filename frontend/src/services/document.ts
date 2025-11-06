import api from "./api";
import type {
  Document,
  DocumentResult,
  UploadProgress,
} from "@/types/document";

export const documentService = {
  // 上传文档
  async uploadDocument(
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<Document> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post("/api/documents/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total && onProgress) {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(progress);
        }
      },
    });

    return response.data;
  },

  // 开始处理文档
  async processDocument(
    documentId: string
  ): Promise<{ success: boolean; message: string }> {
    const response = await api.post(`/api/documents/${documentId}/process`);
    return response.data;
  },

  // 获取文档状态
  async getDocumentStatus(documentId: string): Promise<Document> {
    const response = await api.get(`/api/documents/${documentId}/status`);
    return response.data;
  },

  // 获取文档结果
  async getDocumentResult(documentId: string): Promise<DocumentResult> {
    const response = await api.get(`/api/documents/${documentId}/result`);
    return response.data;
  },

  // 获取文档列表
  async getDocuments(): Promise<Document[]> {
    const response = await api.get("/api/documents");
    return response.data;
  },

  // 删除文档
  async deleteDocument(
    documentId: string
  ): Promise<{ success: boolean; message: string }> {
    const response = await api.delete(`/api/documents/${documentId}`);
    return response.data;
  },
};
