<template>
  <div class="space-y-6">
    <!-- 知识库引用 -->
    <div
      v-if="
        result?.knowledgeReferences && result.knowledgeReferences.length > 0
      "
      class="card"
    >
      <h3 class="text-lg font-semibold text-gray-900 mb-4">相关知识引用</h3>
      <div class="space-y-4">
        <div
          v-for="reference in result.knowledgeReferences"
          :key="reference.id"
          class="knowledge-reference"
        >
          <div class="flex items-start justify-between mb-2">
            <div>
              <h4 class="font-medium text-gray-900">
                {{ reference.documentName }}
              </h4>
              <p class="text-sm text-gray-500">
                相似度: {{ (reference.similarity * 100).toFixed(1) }}%
              </p>
            </div>
            <el-tag :type="getRelevanceType(reference.relevance)">
              相关性: {{ (reference.relevance * 100).toFixed(1) }}%
            </el-tag>
          </div>
          <p class="text-sm text-gray-700 bg-gray-50 rounded p-3">
            {{ reference.context }}
          </p>
        </div>
      </div>
    </div>

    <!-- 无知识库引用 -->
    <div v-else class="card text-center py-12">
      <el-icon class="text-gray-400 mb-4" size="48"><Collection /></el-icon>
      <h3 class="text-lg font-medium text-gray-900 mb-2">无相关知识引用</h3>
      <p class="text-gray-500">当前文档内容在知识库中未找到相关引用</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Collection } from "@element-plus/icons-vue";
import type { DocumentResult } from "@/types/document";

defineProps<{
  result?: DocumentResult;
}>();

const getRelevanceType = (relevance: number) => {
  if (relevance > 0.8) return "success";
  if (relevance > 0.6) return "warning";
  return "info";
};
</script>

<style scoped>
.knowledge-reference {
  @apply p-4 border border-gray-200 rounded-lg;
}
</style>
