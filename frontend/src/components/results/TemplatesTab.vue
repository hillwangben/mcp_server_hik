<template>
  <div class="space-y-6">
    <!-- 模板匹配结果 -->
    <div
      v-if="result?.templateMatches && result.templateMatches.length > 0"
      class="card"
    >
      <h3 class="text-lg font-semibold text-gray-900 mb-4">模板匹配结果</h3>
      <div class="space-y-4">
        <div
          v-for="(match, index) in result.templateMatches"
          :key="match.templateId"
          class="template-match"
        >
          <div class="flex items-center justify-between mb-3">
            <div>
              <h4 class="font-medium text-gray-900">
                {{ match.templateName }}
              </h4>
              <p class="text-sm text-gray-500">
                匹配度: {{ (match.confidence * 100).toFixed(1) }}%
              </p>
            </div>
            <el-tag :type="getConfidenceType(match.confidence)">
              得分: {{ match.score.toFixed(2) }}
            </el-tag>
          </div>

          <!-- 匹配字段 -->
          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <h5 class="text-sm font-medium text-gray-700 mb-2">匹配字段</h5>
              <div class="flex flex-wrap gap-1">
                <el-tag
                  v-for="field in match.matchedFields"
                  :key="field"
                  type="success"
                  size="small"
                >
                  {{ field }}
                </el-tag>
              </div>
            </div>
            <div>
              <h5 class="text-sm font-medium text-gray-700 mb-2">缺失字段</h5>
              <div class="flex flex-wrap gap-1">
                <el-tag
                  v-for="field in match.missingFields"
                  :key="field"
                  type="info"
                  size="small"
                >
                  {{ field }}
                </el-tag>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 无匹配结果 -->
    <div v-else class="card text-center py-12">
      <el-icon class="text-gray-400 mb-4" size="48"><Document /></el-icon>
      <h3 class="text-lg font-medium text-gray-900 mb-2">未找到匹配模板</h3>
      <p class="text-gray-500">当前文档内容与现有模板匹配度较低</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Document } from "@element-plus/icons-vue";
import type { DocumentResult } from "@/types/document";

defineProps<{
  result?: DocumentResult;
}>();

const getConfidenceType = (confidence: number) => {
  if (confidence > 0.8) return "success";
  if (confidence > 0.6) return "warning";
  return "danger";
};
</script>

<style scoped>
.template-match {
  @apply p-4 border border-gray-200 rounded-lg;
}
</style>
