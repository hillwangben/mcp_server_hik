<template>
  <div class="space-y-6">
    <!-- 提取文本 -->
    <div class="card">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">提取文本</h3>
      <div class="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
        <pre class="text-sm text-gray-700 whitespace-pre-wrap">{{
          result?.extractedText || "无提取文本"
        }}</pre>
      </div>
    </div>

    <!-- 表格数据 -->
    <div v-if="result?.tables && result.tables.length > 0" class="card">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">识别表格</h3>
      <div class="space-y-4">
        <div
          v-for="(table, index) in result.tables"
          :key="table.id"
          class="table-container"
        >
          <h4 class="font-medium text-gray-900 mb-2">表格 {{ index + 1 }}</h4>
          <el-table
            :data="table.rows"
            :header-cell-style="{
              backgroundColor: '#f8fafc',
              color: '#374151',
            }"
            border
            size="small"
          >
            <el-table-column
              v-for="(header, colIndex) in table.headers"
              :key="colIndex"
              :prop="colIndex.toString()"
              :label="header"
              min-width="120"
            >
              <template #default="scope">
                {{ scope.row[colIndex] }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>

    <!-- 文档结构 -->
    <div v-if="result?.structure" class="card">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">文档结构</h3>
      <div class="grid md:grid-cols-3 gap-4">
        <div class="text-center">
          <div class="text-2xl font-bold text-blue-600">
            {{ result.structure.pages }}
          </div>
          <div class="text-sm text-gray-600">页数</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold text-blue-600">
            {{ result.structure.paragraphs }}
          </div>
          <div class="text-sm text-gray-600">段落数</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold text-blue-600">
            {{ result.structure.headings?.length || 0 }}
          </div>
          <div class="text-sm text-gray-600">标题数</div>
        </div>
      </div>

      <!-- 标题层次 -->
      <div
        v-if="result.structure.headings && result.structure.headings.length > 0"
        class="mt-4"
      >
        <h4 class="font-medium text-gray-900 mb-2">标题层次</h4>
        <div class="space-y-1">
          <div
            v-for="heading in result.structure.headings"
            :key="heading.id"
            class="heading-item"
            :style="{ marginLeft: `${(heading.level - 1) * 20}px` }"
          >
            <span class="text-sm text-gray-700">{{ heading.text }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { DocumentResult } from "@/types/document";

defineProps<{
  result?: DocumentResult;
}>();
</script>

<style scoped>
.table-container {
  @apply border border-gray-200 rounded-lg p-4;
}

.heading-item {
  @apply py-1 border-l-2 border-blue-200 pl-3;
}
</style>
