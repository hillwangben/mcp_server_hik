<template>
  <div class="space-y-8">
    <!-- 页面标题 -->
    <div class="text-center">
      <h1 class="text-3xl font-bold text-gray-900 mb-4">结果展示</h1>
      <p class="text-lg text-gray-600">
        查看文档分析结果和智能体生成的解决方案
      </p>
    </div>

    <!-- 文档概览 -->
    <div class="card">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <div
            class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center"
          >
            <component
              :is="getFileIcon(currentDocument?.type)"
              class="w-6 h-6 text-blue-600"
            />
          </div>
          <div>
            <h2 class="text-xl font-semibold text-gray-900">
              {{ currentDocument?.name }}
            </h2>
            <p class="text-gray-500">
              {{ formatFileSize(currentDocument?.size || 0) }} •
              {{ formatDate(currentDocument?.uploadedAt || "") }}
            </p>
          </div>
        </div>
        <div class="flex items-center space-x-3">
          <el-button @click="exportResults('json')">导出 JSON</el-button>
          <el-button @click="exportResults('markdown')"
            >导出 Markdown</el-button
          >
          <el-button type="primary" @click="exportResults('html')">
            导出 HTML
          </el-button>
        </div>
      </div>
    </div>

    <!-- 标签页导航 -->
    <div class="card">
      <el-tabs v-model="activeTab" type="card">
        <el-tab-pane label="提取内容" name="content">
          <ContentTab :result="documentResult" />
        </el-tab-pane>
        <el-tab-pane label="分析结果" name="analysis">
          <AnalysisTab :result="documentResult" />
        </el-tab-pane>
        <el-tab-pane label="模板匹配" name="templates">
          <TemplatesTab :result="documentResult" />
        </el-tab-pane>
        <el-tab-pane label="知识库" name="knowledge">
          <KnowledgeTab :result="documentResult" />
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 快速操作 -->
    <div class="card">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">快速操作</h3>
      <div class="flex flex-wrap gap-4">
        <el-button @click="copyToClipboard">复制结果</el-button>
        <el-button @click="downloadRawText">下载原始文本</el-button>
        <el-button @click="processNewDocument">处理新文档</el-button>
        <el-button type="primary" @click="viewProcessingHistory">
          查看处理历史
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import ContentTab from "@/components/results/ContentTab.vue";
import AnalysisTab from "@/components/results/AnalysisTab.vue";
import TemplatesTab from "@/components/results/TemplatesTab.vue";
import KnowledgeTab from "@/components/results/KnowledgeTab.vue";
import { useDocumentStore } from "@/stores/document";
import { documentService } from "@/services/document";
import { formatFileSize } from "@/utils/file";

const route = useRoute();
const router = useRouter();
const documentStore = useDocumentStore();

// 状态
const activeTab = ref("content");
const currentDocument = ref<any>(null);
const documentResult = ref<any>(null);

// 生命周期
onMounted(async () => {
  await loadDocumentAndResult();
});

// 方法
const loadDocumentAndResult = async () => {
  const documentId = route.params.id as string;
  if (documentId) {
    try {
      currentDocument.value = await documentService.getDocumentStatus(
        documentId
      );
      documentResult.value = await documentService.getDocumentResult(
        documentId
      );
    } catch (error) {
      ElMessage.error("加载文档结果失败");
      console.error("加载文档结果失败:", error);
    }
  }
};

const exportResults = (format: "json" | "markdown" | "html") => {
  if (!documentResult.value) {
    ElMessage.warning("没有可导出的结果");
    return;
  }

  const filename = `${
    currentDocument.value?.name || "document"
  }_result.${format}`;
  let content = "";

  switch (format) {
    case "json":
      content = JSON.stringify(documentResult.value, null, 2);
      break;
    case "markdown":
      content = generateMarkdown(documentResult.value);
      break;
    case "html":
      content = generateHTML(documentResult.value);
      break;
  }

  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  ElMessage.success(`结果已导出为 ${format.toUpperCase()} 格式`);
};

const copyToClipboard = async () => {
  if (!documentResult.value) {
    ElMessage.warning("没有可复制的结果");
    return;
  }

  try {
    const text = JSON.stringify(documentResult.value, null, 2);
    await navigator.clipboard.writeText(text);
    ElMessage.success("结果已复制到剪贴板");
  } catch (error) {
    ElMessage.error("复制失败");
  }
};

const downloadRawText = () => {
  if (!documentResult.value?.extractedText) {
    ElMessage.warning("没有可下载的文本内容");
    return;
  }

  const filename = `${currentDocument.value?.name || "document"}_raw.txt`;
  const blob = new Blob([documentResult.value.extractedText], {
    type: "text/plain",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  ElMessage.success("原始文本已下载");
};

const processNewDocument = () => {
  router.push("/upload");
};

const viewProcessingHistory = () => {
  // 这里可以跳转到处理历史页面
  ElMessage.info("处理历史功能开发中");
};

// 工具函数
const generateMarkdown = (result: any): string => {
  let markdown = `# 文档分析结果\n\n`;

  if (result.extractedText) {
    markdown += `## 提取内容\n\n${result.extractedText}\n\n`;
  }

  if (result.semanticAnalysis?.summary) {
    markdown += `## 内容摘要\n\n${result.semanticAnalysis.summary}\n\n`;
  }

  if (result.semanticAnalysis?.keywords?.length > 0) {
    markdown += `## 关键词\n\n`;
    result.semanticAnalysis.keywords.forEach((keyword: any) => {
      markdown += `- ${keyword.text} (${keyword.score.toFixed(2)})\n`;
    });
    markdown += "\n";
  }

  return markdown;
};

const generateHTML = (result: any): string => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>文档分析结果</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
    h1 { color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px; }
    h2 { color: #555; margin-top: 30px; }
    .keyword { background: #f0f8ff; padding: 2px 6px; border-radius: 3px; margin-right: 5px; }
  </style>
</head>
<body>
  <h1>文档分析结果</h1>

  <h2>提取内容</h2>
  <p>${result.extractedText?.replace(/\n/g, "<br>") || "无内容"}</p>

  <h2>内容摘要</h2>
  <p>${result.semanticAnalysis?.summary || "无摘要"}</p>

  <h2>关键词</h2>
  <div>
    ${
      result.semanticAnalysis?.keywords
        ?.map(
          (k: any) =>
            `<span class="keyword">${k.text} (${k.score.toFixed(2)})</span>`
        )
        .join("") || "无关键词"
    }
  </div>
</body>
</html>
  `;
};

const getFileIcon = (type?: string) => {
  const icons: Record<string, string> = {
    pdf: "DocumentPdf",
    docx: "DocumentWord",
    xlsx: "DocumentExcel",
  };
  return icons[type || ""] || "Document";
};

const formatDate = (dateString: string) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("zh-CN");
};
</script>
