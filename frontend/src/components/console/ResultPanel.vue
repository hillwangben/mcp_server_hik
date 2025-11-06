<template>
  <div class="result-panel h-full flex flex-col">
    <!-- 面板标题 -->
    <div class="panel-header border-b border-gray-200 px-6 py-4">
      <h2 class="text-lg font-semibold text-gray-900">结果展示</h2>
      <p class="text-sm text-gray-500 mt-1">
        查看智能体处理结果和分析报告
      </p>
    </div>

    <!-- 内容区域 -->
    <div class="panel-content flex-1 overflow-y-auto p-6 space-y-6">
      <!-- 无结果状态 -->
      <div v-if="!currentResult" class="empty-state text-center py-12">
        <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <el-icon class="w-8 h-8 text-gray-400"><Document /></el-icon>
        </div>
        <h3 class="text-lg font-medium text-gray-900 mb-2">暂无处理结果</h3>
        <p class="text-gray-500 max-w-sm mx-auto">
          请通过对话界面上传文档并开始处理，处理完成后结果将在此显示
        </p>
      </div>

      <!-- 有结果状态 -->
      <div v-else class="space-y-6">
        <!-- 文档概览 -->
        <div class="document-overview card">
          <div class="flex items-center space-x-4">
            <div
              class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center"
            >
              <component
                :is="getFileIcon(currentDocument?.type)"
                class="w-6 h-6 text-blue-600"
              />
            </div>
            <div class="flex-1">
              <h3 class="text-lg font-semibold text-gray-900">
                {{ currentDocument?.name }}
              </h3>
              <p class="text-sm text-gray-500">
                {{ formatFileSize(currentDocument?.size || 0) }} •
                {{ formatDate(currentDocument?.uploadedAt || '') }}
              </p>
            </div>
            <div class="flex items-center space-x-2">
              <el-button size="small" @click="exportResult('json')">
                JSON
              </el-button>
              <el-button size="small" @click="exportResult('markdown')">
                Markdown
              </el-button>
              <el-button size="small" type="primary" @click="exportResult('html')">
                HTML
              </el-button>
            </div>
          </div>
        </div>

        <!-- 标签页导航 -->
        <div class="card">
          <el-tabs v-model="activeTab" type="card">
            <el-tab-pane label="内容提取" name="content">
              <ContentTab :result="currentResult" />
            </el-tab-pane>
            <el-tab-pane label="语义分析" name="analysis">
              <AnalysisTab :result="currentResult" />
            </el-tab-pane>
            <el-tab-pane label="模板匹配" name="templates">
              <TemplatesTab :result="currentResult" />
            </el-tab-pane>
            <el-tab-pane label="知识关联" name="knowledge">
              <KnowledgeTab :result="currentResult" />
            </el-tab-pane>
          </el-tabs>
        </div>

        <!-- 处理统计 -->
        <div class="processing-stats card">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">处理统计</h3>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div class="stat-item text-center">
              <div class="text-2xl font-bold text-blue-600">
                {{ currentResult?.extractedText?.length || 0 }}
              </div>
              <div class="text-sm text-gray-500">字符数</div>
            </div>
            <div class="stat-item text-center">
              <div class="text-2xl font-bold text-green-600">
                {{ currentResult?.semanticAnalysis?.keywords?.length || 0 }}
              </div>
              <div class="text-sm text-gray-500">关键词</div>
            </div>
            <div class="stat-item text-center">
              <div class="text-2xl font-bold text-purple-600">
                {{ currentResult?.structureAnalysis?.sections?.length || 0 }}
              </div>
              <div class="text-sm text-gray-500">章节</div>
            </div>
            <div class="stat-item text-center">
              <div class="text-2xl font-bold text-orange-600">
                {{ currentResult?.templateMatching?.confidence ? Math.round(currentResult.templateMatching.confidence * 100) : 0 }}%
              </div>
              <div class="text-sm text-gray-500">匹配度</div>
            </div>
          </div>
        </div>

        <!-- 快速操作 -->
        <div class="quick-actions card">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">快速操作</h3>
          <div class="flex flex-wrap gap-3">
            <el-button @click="copyToClipboard">
              <el-icon class="mr-1"><DocumentCopy /></el-icon>
              复制结果
            </el-button>
            <el-button @click="downloadRawText">
              <el-icon class="mr-1"><Download /></el-icon>
              下载文本
            </el-button>
            <el-button @click="processSimilar">
              <el-icon class="mr-1"><Refresh /></el-icon>
              类似处理
            </el-button>
            <el-button type="primary" @click="viewFullResults">
              <el-icon class="mr-1"><View /></el-icon>
              完整视图
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Document,
  DocumentCopy,
  Download,
  Refresh,
  View
} from '@element-plus/icons-vue'
import ContentTab from '@/components/results/ContentTab.vue'
import AnalysisTab from '@/components/results/AnalysisTab.vue'
import TemplatesTab from '@/components/results/TemplatesTab.vue'
import KnowledgeTab from '@/components/results/KnowledgeTab.vue'
import { useDocumentStore } from '@/stores/document'
import { formatFileSize } from '@/utils/file'

const router = useRouter()
const documentStore = useDocumentStore()

// Refs
const activeTab = ref('content')
const currentResult = ref<any>(null)
const currentDocument = ref<any>(null)

// Props
const props = defineProps<{
  documentId?: string
}>()

// Watchers
watch(() => props.documentId, async (newDocumentId) => {
  if (newDocumentId) {
    await loadDocumentAndResult(newDocumentId)
  }
}, { immediate: true })

// Methods
const loadDocumentAndResult = async (documentId: string) => {
  try {
    // 这里应该调用 API 获取文档和结果
    // 暂时使用模拟数据
    currentDocument.value = {
      id: documentId,
      name: '示例文档.pdf',
      type: 'pdf',
      size: 1024000,
      uploadedAt: new Date().toISOString()
    }

    currentResult.value = {
      extractedText: '这是从文档中提取的示例文本内容...',
      semanticAnalysis: {
        summary: '这是一个示例文档的摘要内容',
        keywords: [
          { text: '示例', score: 0.95 },
          { text: '文档', score: 0.92 },
          { text: '内容', score: 0.88 }
        ]
      },
      structureAnalysis: {
        sections: [
          { title: '引言', level: 1 },
          { title: '主要内容', level: 1 },
          { title: '结论', level: 1 }
        ]
      },
      templateMatching: {
        templateName: '标准报告模板',
        confidence: 0.85
      }
    }
  } catch (error) {
    ElMessage.error('加载文档结果失败')
    console.error('加载文档结果失败:', error)
  }
}

const exportResult = (format: 'json' | 'markdown' | 'html') => {
  if (!currentResult.value) {
    ElMessage.warning('没有可导出的结果')
    return
  }

  const filename = `${
    currentDocument.value?.name || 'document'
  }_result.${format}`
  let content = ''

  switch (format) {
    case 'json':
      content = JSON.stringify(currentResult.value, null, 2)
      break
    case 'markdown':
      content = generateMarkdown(currentResult.value)
      break
    case 'html':
      content = generateHTML(currentResult.value)
      break
  }

  const blob = new Blob([content], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)

  ElMessage.success(`结果已导出为 ${format.toUpperCase()} 格式`)
}

const copyToClipboard = async () => {
  if (!currentResult.value) {
    ElMessage.warning('没有可复制的结果')
    return
  }

  try {
    const text = JSON.stringify(currentResult.value, null, 2)
    await navigator.clipboard.writeText(text)
    ElMessage.success('结果已复制到剪贴板')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

const downloadRawText = () => {
  if (!currentResult.value?.extractedText) {
    ElMessage.warning('没有可下载的文本内容')
    return
  }

  const filename = `${currentDocument.value?.name || 'document'}_raw.txt`
  const blob = new Blob([currentResult.value.extractedText], {
    type: 'text/plain',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)

  ElMessage.success('原始文本已下载')
}

const processSimilar = () => {
  ElMessage.info('类似处理功能开发中')
}

const viewFullResults = () => {
  if (currentDocument.value?.id) {
    router.push(`/results/${currentDocument.value.id}`)
  }
}

// 工具函数
const generateMarkdown = (result: any): string => {
  let markdown = `# 文档分析结果\n\n`

  if (result.extractedText) {
    markdown += `## 提取内容\n\n${result.extractedText}\n\n`
  }

  if (result.semanticAnalysis?.summary) {
    markdown += `## 内容摘要\n\n${result.semanticAnalysis.summary}\n\n`
  }

  if (result.semanticAnalysis?.keywords?.length > 0) {
    markdown += `## 关键词\n\n`
    result.semanticAnalysis.keywords.forEach((keyword: any) => {
      markdown += `- ${keyword.text} (${keyword.score.toFixed(2)})\n`
    })
    markdown += '\n'
  }

  return markdown
}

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
  <p>${result.extractedText?.replace(/\n/g, '<br>') || '无内容'}</p>

  <h2>内容摘要</h2>
  <p>${result.semanticAnalysis?.summary || '无摘要'}</p>

  <h2>关键词</h2>
  <div>
    ${
      result.semanticAnalysis?.keywords
        ?.map(
          (k: any) =>
            `<span class="keyword">${k.text} (${k.score.toFixed(2)})</span>`
        )
        .join('') || '无关键词'
    }
  </div>
</body>
</html>
  `
}

const getFileIcon = (type?: string) => {
  const icons: Record<string, string> = {
    pdf: 'DocumentPdf',
    docx: 'DocumentWord',
    xlsx: 'DocumentExcel',
  }
  return icons[type || ''] || 'Document'
}

const formatDate = (dateString: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}
</script>

<style scoped>
.result-panel {
  @apply bg-white rounded-lg shadow-sm;
}

.panel-content {
  @apply bg-gray-50;
}

.empty-state {
  @apply bg-white rounded-lg border-2 border-dashed border-gray-300;
}

.card {
  @apply bg-white rounded-lg shadow-sm p-6;
}

.stat-item {
  @apply bg-gray-50 rounded-lg p-4;
}
</style>
