<template>
  <div class="space-y-8">
    <!-- 欢迎区域 -->
    <section class="text-center py-12">
      <h1 class="text-4xl font-bold text-gray-900 mb-4">
        多智能体文档处理系统
      </h1>
      <p class="text-xl text-gray-600 max-w-2xl mx-auto">
        基于先进的多智能体 AI 技术，提供智能化的文档处理、分析和解决方案生成
      </p>
      <div class="mt-8 flex justify-center space-x-4">
        <router-link to="/console" class="btn-primary text-lg px-8 py-3">
          智能操作台
        </router-link>
        <router-link to="/upload" class="btn-outline text-lg px-8 py-3">
          传统上传
        </router-link>
      </div>
      <p class="text-sm text-gray-500 mt-4">
        推荐使用智能操作台，通过对话方式进行更便捷的文档处理
      </p>
    </section>

    <!-- 功能特性 -->
    <section class="grid md:grid-cols-3 gap-8">
      <div
        v-for="feature in features"
        :key="feature.title"
        class="card text-center"
      >
        <div
          class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4"
        >
          <component :is="feature.icon" class="w-6 h-6 text-blue-600" />
        </div>
        <h3 class="text-lg font-semibold text-gray-900 mb-2">
          {{ feature.title }}
        </h3>
        <p class="text-gray-600">
          {{ feature.description }}
        </p>
      </div>
    </section>

    <!-- 最近文档 -->
    <section v-if="recentDocuments.length > 0">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-2xl font-bold text-gray-900">最近文档</h2>
        <router-link
          to="/upload"
          class="text-blue-600 hover:text-blue-700 font-medium"
        >
          查看全部
        </router-link>
      </div>
      <div class="grid gap-4">
        <div
          v-for="document in recentDocuments"
          :key="document.id"
          class="card flex items-center justify-between"
        >
          <div class="flex items-center space-x-4">
            <div
              class="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center"
            >
              <component
                :is="getFileIcon(document.type)"
                class="w-5 h-5 text-gray-600"
              />
            </div>
            <div>
              <h3 class="font-medium text-gray-900">{{ document.name }}</h3>
              <p class="text-sm text-gray-500">
                {{ formatFileSize(document.size) }} •
                {{ formatDate(document.uploadedAt) }}
              </p>
            </div>
          </div>
          <div class="flex items-center space-x-2">
            <el-tag :type="getStatusType(document.status)">
              {{ getStatusText(document.status) }}
            </el-tag>
            <router-link
              v-if="document.status === 'completed'"
              :to="`/results/${document.id}`"
              class="text-blue-600 hover:text-blue-700"
            >
              查看结果
            </router-link>
          </div>
        </div>
      </div>
    </section>

    <!-- 系统统计 -->
    <section class="grid md:grid-cols-4 gap-6">
      <div v-for="stat in stats" :key="stat.label" class="card text-center">
        <div class="text-2xl font-bold text-blue-600 mb-2">
          {{ stat.value }}
        </div>
        <div class="text-sm text-gray-600">
          {{ stat.label }}
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useDocumentStore } from "@/stores/document";
import { formatFileSize } from "@/utils/file";
import {
  Document,
  UploadFilled,
  Search,
  Collection,
} from "@element-plus/icons-vue";

const documentStore = useDocumentStore();

// 计算属性
const recentDocuments = computed(() => documentStore.recentDocuments);

// 功能特性
const features = [
  {
    title: "智能文档处理",
    description:
      "支持 PDF、DOCX、Excel 等多种格式，自动提取文本、表格和图像内容",
    icon: Document,
  },
  {
    title: "多智能体协同",
    description: "多个 AI 智能体协同工作，提供全面的文档分析和理解",
    icon: Search,
  },
  {
    title: "模板化解决方案",
    description: "基于内容特征自动匹配最佳模板，生成结构化的解决方案",
    icon: Collection,
  },
];

// 系统统计（模拟数据）
const stats = [
  { label: "处理文档数", value: "1,234" },
  { label: "模板数量", value: "56" },
  { label: "平均处理时间", value: "2.3分钟" },
  { label: "成功率", value: "98.5%" },
];

// 工具函数
const getFileIcon = (type: string) => {
  const icons = {
    pdf: "DocumentPdf",
    docx: "DocumentWord",
    xlsx: "DocumentExcel",
  };
  return icons[type] || "Document";
};

const getStatusType = (status: string) => {
  const types: Record<string, any> = {
    completed: "success",
    processing: "warning",
    failed: "danger",
    uploading: "info",
  };
  return types[status] || "info";
};

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    completed: "已完成",
    processing: "处理中",
    failed: "失败",
    uploading: "上传中",
    uploaded: "已上传",
  };
  return texts[status] || status;
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("zh-CN");
};
</script>
