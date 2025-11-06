import api from "./api";
import type { Template, TemplateMatch, TemplateUpload } from "@/types/template";

export const templateService = {
  // 获取模板列表
  async getTemplates(): Promise<Template[]> {
    const response = await api.get("/api/templates");
    return response.data;
  },

  // 上传模板
  async uploadTemplate(templateData: TemplateUpload): Promise<Template> {
    const formData = new FormData();
    formData.append("file", templateData.file);
    formData.append("name", templateData.name);
    formData.append("description", templateData.description);
    formData.append("category", templateData.category);

    const response = await api.post("/api/templates/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  },

  // 模板匹配
  async matchTemplate(documentId: string): Promise<TemplateMatch[]> {
    const response = await api.post(`/api/templates/match`, { documentId });
    return response.data;
  },

  // 删除模板
  async deleteTemplate(
    templateId: string
  ): Promise<{ success: boolean; message: string }> {
    const response = await api.delete(`/api/templates/${templateId}`);
    return response.data;
  },

  // 获取模板详情
  async getTemplate(templateId: string): Promise<Template> {
    const response = await api.get(`/api/templates/${templateId}`);
    return response.data;
  },
};
