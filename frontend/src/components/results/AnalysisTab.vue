<template>
  <div class="space-y-6">
    <!-- 语义分析 -->
    <div class="card">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">语义分析</h3>
      <div class="space-y-4">
        <div>
          <h4 class="font-medium text-gray-900 mb-2">内容摘要</h4>
          <p class="text-gray-700 bg-gray-50 rounded-lg p-4">
            {{ result?.semanticAnalysis?.summary || "无摘要内容" }}
          </p>
        </div>

        <div>
          <h4 class="font-medium text-gray-900 mb-2">情感分析</h4>
          <el-tag :type="getSentimentType(result?.semanticAnalysis?.sentiment)">
            {{ getSentimentText(result?.semanticAnalysis?.sentiment) }}
          </el-tag>
        </div>
      </div>
    </div>

    <!-- 关键词 -->
    <div
      v-if="
        result?.semanticAnalysis?.keywords &&
        result.semanticAnalysis.keywords.length > 0
      "
      class="card"
    >
      <h3 class="text-lg font-semibold text-gray-900 mb-4">关键词分析</h3>
      <div class="flex flex-wrap gap-2">
        <el-tag
          v-for="keyword in result.semanticAnalysis.keywords"
          :key="keyword.text"
          :type="getKeywordType(keyword.score)"
          size="large"
        >
          {{ keyword.text }} ({{ keyword.score.toFixed(2) }})
        </el-tag>
      </div>
    </div>

    <!-- 实体识别 -->
    <div
      v-if="
        result?.semanticAnalysis?.entities &&
        result.semanticAnalysis.entities.length > 0
      "
      class="card"
    >
      <h3 class="text-lg font-semibold text-gray-900 mb-4">实体识别</h3>
      <el-table :data="result.semanticAnalysis.entities" size="small">
        <el-table-column prop="text" label="实体" />
        <el-table-column prop="type" label="类型" />
        <el-table-column prop="confidence" label="置信度">
          <template #default="scope">
            {{ (scope.row.confidence * 100).toFixed(1) }}%
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { DocumentResult } from "@/types/document";

defineProps<{
  result?: DocumentResult;
}>();

const getSentimentType = (sentiment?: string) => {
  const types: Record<string, any> = {
    positive: "success",
    negative: "danger",
    neutral: "info",
  };
  return types[sentiment || "neutral"] || "info";
};

const getSentimentText = (sentiment?: string) => {
  const texts: Record<string, string> = {
    positive: "积极",
    negative: "消极",
    neutral: "中性",
  };
  return texts[sentiment || "neutral"] || "中性";
};

const getKeywordType = (score: number) => {
  if (score > 0.8) return "danger";
  if (score > 0.6) return "warning";
  if (score > 0.4) return "success";
  return "info";
};
</script>
