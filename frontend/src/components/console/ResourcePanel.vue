<template>
  <div class="resource-panel h-full flex flex-col">
    <!-- 面板标题 -->
    <div class="panel-header border-b border-gray-200 px-6 py-4">
      <h2 class="text-lg font-semibold text-gray-900">资源管理</h2>
      <p class="text-sm text-gray-500 mt-1">
        管理已上传文档、模板和处理历史
      </p>
    </div>

    <!-- 标签页导航 -->
    <div class="border-b border-gray-200">
      <el-tabs v-model="activeTab" type="card" class="px-6">
        <el-tab-pane label="文档" name="documents">
          <template #label>
            <div class="flex items-center space-x-1">
              <el-icon><Document /></el-icon>
              <span>文档</span>
            </div>
          </template>
        </el-tab-pane>
        <el-tab-pane label="模板" name="templates">
          <template #label>
            <div class="flex items-center space-x-1">
              <el-icon><Collection /></el-icon>
              <span>模板</span>
            </div>
          </template>
        </el-tab-pane>
        <el-tab-pane label="历史" name="history">
          <template #label>
            <div class="flex items-center space-x-1">
              <el-icon><Clock /></el-icon>
              <span>历史</span>
            </div>
          </template>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 内容区域 -->
    <div class="panel-content flex-1 overflow-y-auto p-6 space-y-4">
      <!-- 文档标签页 -->
      <div v-if="activeTab === 'documents'" class="space-y-4">
        <!-- 搜索和筛选 -->
        <div class="flex space-x-3">
          <el-input
            v-model="searchText"
            placeholder="搜索文档..."
            size="small"
            :prefix-icon="Search"
            clearable
          />
          <el-select v-model="filterType" placeholder="文件类型" size="small">
            <el-option label="全部" value="" />
            <el-option label="PDF" value="pdf" />
            <el-option label="Word" value="docx" />
            <el-option label="Excel" value="xlsx" />
          </el-select>
        </div>

        <!-- 文档列表 -->
        <div class="space-y-3">
          <div
            v-for="document in filteredDocuments"
            :key="document.id"
            class="document-item card cursor-pointer hover:shadow-md transition-shadow"
            @click="selectDocument(document)"
          >
            <div class="flex items-center space-x-3">
              <div
                class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center"
              >
                <component
                  :is="getFileIcon(document.type)"
                  class="w-5 h-5 text-blue-600"
                />
              </div>
              <div class="flex-1 min-w-0">
                <h3 class="font-medium text-gray-900 truncate">
                  {{ document.name }}
                </h3>
                <p class="text-sm text-gray-500">
                  {{ formatFileSize(document.size) }} •
                  {{ formatDate(document.uploadedAt) }}
                </p>
              </div>
              <div class="flex items-center space-x-2">
                <el-tag :type="getStatusType(document.status)" size="small">
                  {{ getStatusText(document.status) }}
                </el-tag>
                <el-button
                  size="small"
                  text
                  :icon="More"
                  @click.stop="showDocumentMenu(document)"
                />
              </div>
            </div>
          </div>

          <!-- 空状态 -->
          <div v-if="filteredDocuments.length === 0" class="empty-state text-center py-8">
            <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <el-icon class="w-6 h-6 text-gray-400"><Document /></el-icon>
            </div>
            <p class="text-gray-500">
              {{ searchText || filterType ? '没有找到匹配的文档' : '暂无文档' }}
            </p>
            <p class="text-sm text-gray-400 mt-1">
              请通过对话界面上传文档
            </p>
          </div>
        </div>
      </div>

      <!-- 模板标签页 -->
      <div v-if="activeTab === 'templates'" class="space-y-4">
        <!-- 模板列表 -->
        <div class="grid gap-4">
          <div
            v-for="template in templates"
            :key="template.id"
            class="template-item card cursor-pointer hover:shadow-md transition-shadow"
            @click="selectTemplate(template)"
          >
            <div class="flex items-start space-x-3">
              <div
                class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center"
              >
                <el-icon class="w-5 h-5 text-green-600"><Collection /></el-icon>
              </div>
              <div class="flex-1">
                <h3 class="font-medium text-gray-900 mb-1">
                  {{ template.name }}
                </h3>
                <p class="text-sm text-gray-500 mb-2">
                  {{ template.description }}
                </p>
                <div class="flex items-center space-x-4 text-xs text-gray-400">
                  <span>适用: {{ template.applicableTypes.join(', ') }}</span>
                  <span>使用次数: {{ template.usageCount }}</span>
                </div>
              </div>
              <el-tag :type="template.isCustom ? 'warning' : 'success'" size="small">
                {{ template.isCustom ? '自定义' : '系统' }}
              </el-tag>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-if="templates.length === 0" class="empty-state text-center py-8">
          <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <el-icon class="w-6 h-6 text-gray-400"><Collection /></el-icon>
          </div>
          <p class="text-gray-500">暂无模板</p>
          <p class="text-sm text-gray-400 mt-1">
            系统将自动为您匹配最合适的模板
          </p>
        </div>
      </div>

      <!-- 历史标签页 -->
      <div v-if="activeTab === 'history'" class="space-y-4">
        <!-- 历史记录列表 -->
        <div class="space-y-3">
          <div
            v-for="record in historyRecords"
            :key="record.id"
            class="history-item card cursor-pointer hover:shadow-md transition-shadow"
            @click="viewHistoryRecord(record)"
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-3">
                <div
                  class="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center"
                >
                  <el-icon class="w-4 h-4 text-purple-600"><Clock /></el-icon>
                </div>
                <div>
                  <h3 class="font-medium text-gray-900">
                    {{ record.action }}
                  </h3>
                  <p class="text-sm text-gray-500">
                    {{ formatTime(record.timestamp) }}
                  </p>
                </div>
              </div>
              <el-tag :type="getHistoryStatusType(record.status)" size="small">
                {{ getHistoryStatusText(record.status) }}
              </el-tag>
            </div>
            <div v-if="record.details" class="mt-2 text-sm text-gray-600">
              {{ record.details }}
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-if="historyRecords.length === 0" class="empty-state text-center py-8">
          <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <el-icon class="w-6 h-6 text-gray-400"><Clock /></el-icon>
          </div>
          <p class="text-gray-500">暂无历史记录</p>
          <p class="text-sm text-gray-400 mt-1">
            您的操作记录将在此显示
          </p>
        </div>
      </div>
    </div>

    <!-- 底部操作 -->
    <div class="panel-footer border-t border-gray-200 p-4">
      <div class="flex justify-between items-center">
        <span class="text-sm text-gray-500">
          共 {{ getTotalCount }} 项
        </span>
        <div class="flex space-x-2">
          <el-button size="small" @click="refreshData">
            <el-icon class="mr-1"><Refresh /></el-icon>
            刷新
          </el-button>
          <el-button size="small" type="primary" @click="uploadNewResource">
            <el-icon class="mr-1"><Plus /></el-icon>
            上传
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Document,
  Collection,
  Clock,
  Search,
  More,
  Refresh,
  Plus
} from '@element-plus/icons-vue'
import { useDocumentStore } from '@/stores/document'
import { useTemplateStore } from '@/stores/template'
import { formatFileSize } from '@/utils/file'

const router = useRouter()
const documentStore = useDocumentStore()
const templateStore = useTemplateStore()

// Refs
const activeTab = ref('documents')
const searchText = ref('')
const filterType = ref('')

// 模拟数据
const documents = ref([
  {
    id: '1',
    name: '项目报告.pdf',
    type: 'pdf',
    size: 2048000,
    uploadedAt: new Date('2024-01-15').toISOString(),
    status: 'completed'
  },
  {
    id: '2',
    name: '需求文档.docx',
    type: 'docx',
    size: 1536000,
    uploadedAt: new Date('2024-01-14').toISOString(),
    status: 'processing'
  },
  {
    id: '3',
    name: '数据表格.xlsx',
    type: 'xlsx',
    size: 1024000,
    uploadedAt: new Date('2024-01-13').toISOString(),
    status: 'completed'
  }
])

const templates = ref([
  {
    id: '1',
    name: '标准报告模板',
    description: '适用于各类分析报告和总结文档',
    applicableTypes: ['pdf', 'docx'],
    usageCount: 156,
    isCustom: false
  },
  {
    id: '2',
    name: '数据表格模板',
    description: '专门用于Excel表格数据的分析和展示',
    applicableTypes: ['xlsx'],
    usageCount: 89,
    isCustom: false
  },
  {
    id: '3',
    name: '自定义业务模板',
    description: '用户自定义的业务流程文档模板',
    applicableTypes: ['pdf', 'docx'],
    usageCount: 23,
    isCustom: true
  }
])

const historyRecords = ref([
  {
    id: '1',
    action: '文档处理完成',
    timestamp: new Date('2024-01-15T10:30:00').toISOString(),
    status: 'success',
    details: '项目报告.pdf 分析完成'
  },
  {
    id: '2',
    action: '模板匹配',
    timestamp: new Date('2024-01-15T09:15:00').toISOString(),
    status: 'success',
    details: '为需求文档.docx 匹配标准报告模板'
  },
  {
    id: '3',
    action: '文档上传',
    timestamp: new Date('2024-01-14T16:45:00').toISOString(),
    status: 'success',
    details: '数据表格.xlsx 上传成功'
  }
])

// Computed
const filteredDocuments = computed(() => {
  let filtered = documents.value

  // 按搜索文本过滤
  if (searchText.value) {
    filtered = filtered.filter(doc =>
      doc.name.toLowerCase().includes(searchText.value.toLowerCase())
    )
  }

  // 按文件类型过滤
  if (filterType.value) {
    filtered = filtered.filter(doc => doc.type === filterType.value)
  }

  return filtered
})

const getTotalCount = computed(() => {
  switch (activeTab.value) {
    case 'documents':
      return filteredDocuments.value.length
    case 'templates':
      return templates.value.length
    case 'history':
      return historyRecords.value.length
    default:
      return 0
  }
})

// Methods
const selectDocument = (document: any) => {
  // 触发事件，让父组件知道选择了文档
  emit('documentSelected', document.id)
  ElMessage.info(`选择了文档: ${document.name}`)
}

const selectTemplate = (template: any) => {
  ElMessage.info(`选择了模板: ${template.name}`)
}

const viewHistoryRecord = (record: any) => {
  ElMessage.info(`查看历史记录: ${record.action}`)
}

const showDocumentMenu = (document: any) => {
  // 这里可以实现文档操作菜单
  ElMessage.info(`文档操作: ${document.name}`)
}

const refreshData = () => {
  ElMessage.success('数据已刷新')
}

const uploadNewResource = () => {
  switch (activeTab.value) {
    case 'documents':
      ElMessage.info('上传新文档')
      break
    case 'templates':
      ElMessage.info('上传新模板')
      break
    default:
      ElMessage.info('上传新资源')
  }
}

// 工具函数
const getFileIcon = (type: string) => {
  const icons: Record<string, string> = {
    pdf: 'DocumentPdf',
    docx: 'DocumentWord',
    xlsx: 'DocumentExcel',
  }
  return icons[type] || 'Document'
}

const getStatusType = (status: string) => {
  const types: Record<string, any> = {
    completed: 'success',
    processing: 'warning',
    failed: 'danger',
    uploading: 'info',
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    completed: '已完成',
    processing: '处理中',
    failed: '失败',
    uploading: '上传中',
    uploaded: '已上传',
  }
  return texts[status] || status
}

const getHistoryStatusType = (status: string) => {
  const types: Record<string, any> = {
    success: 'success',
    warning: 'warning',
    error: 'danger',
    info: 'info',
  }
  return types[status] || 'info'
}

const getHistoryStatusText = (status: string) => {
  const texts: Record<string, string> = {
    success: '成功',
    warning: '警告',
    error: '错误',
    info: '信息',
  }
  return texts[status] || status
}

const formatDate = (dateString: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

const formatTime = (dateString: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Emits
const emit = defineEmits<{
  documentSelected: [documentId: string]
}>()
</script>

<style scoped>
.resource-panel {
  @apply bg-white rounded-lg shadow-sm;
}

.panel-content {
  @apply bg-gray-50;
}

.card {
  @apply bg-white rounded-lg shadow-sm p-4;
}

.empty-state {
  @apply bg-white rounded-lg border-2 border-dashed border-gray-300;
}

.document-item:hover,
.template-item:hover,
.history-item:hover {
  @apply border-blue-200;
}
</style>
