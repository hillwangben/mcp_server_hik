<template>
  <div class="console-page min-h-screen bg-gray-100">
    <!-- 页面标题 -->
    <div class="page-header bg-white shadow-sm border-b border-gray-200">
      <div class="container mx-auto px-6 py-4">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-bold text-gray-900">智能操作台</h1>
            <p class="text-gray-600 mt-1">
              通过对话方式进行文档处理、指令下发和结果调整
            </p>
          </div>
          <div class="flex items-center space-x-4">
            <el-button @click="backToHome">
              <el-icon class="mr-1"><ArrowLeft /></el-icon>
              返回首页
            </el-button>
            <el-button type="primary" @click="showHelp">
              <el-icon class="mr-1"><QuestionFilled /></el-icon>
              使用帮助
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作台主体 -->
    <div class="console-main container mx-auto px-6 py-6">
      <div class="grid grid-cols-12 gap-6 h-[calc(100vh-200px)]">
        <!-- 左侧：结果展示区域 -->
        <div class="col-span-3">
          <ResultPanel
            :document-id="selectedDocumentId"
            class="h-full"
          />
        </div>

        <!-- 中间：对话操作区域 -->
        <div class="col-span-6">
          <ChatInterface
            class="h-full"
            @document-processed="handleDocumentProcessed"
          />
        </div>

        <!-- 右侧：资源管理区域 -->
        <div class="col-span-3">
          <ResourcePanel
            class="h-full"
            @document-selected="handleDocumentSelected"
          />
        </div>
      </div>
    </div>

    <!-- 快捷操作栏 -->
    <div class="console-footer bg-white border-t border-gray-200">
      <div class="container mx-auto px-6 py-3">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-6 text-sm text-gray-600">
            <div class="flex items-center space-x-2">
              <div class="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>系统运行正常</span>
            </div>
            <div class="flex items-center space-x-2">
              <el-icon><User /></el-icon>
              <span>智能体在线</span>
            </div>
            <div class="flex items-center space-x-2">
              <el-icon><DataLine /></el-icon>
              <span>处理队列: 0</span>
            </div>
          </div>
          <div class="flex items-center space-x-3">
            <el-button size="small" text @click="clearConsole">
              <el-icon class="mr-1"><Delete /></el-icon>
              清空对话
            </el-button>
            <el-button size="small" text @click="exportSession">
              <el-icon class="mr-1"><Download /></el-icon>
              导出会话
            </el-button>
            <el-button size="small" text @click="showSettings">
              <el-icon class="mr-1"><Setting /></el-icon>
              设置
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ArrowLeft,
  QuestionFilled,
  User,
  DataLine,
  Delete,
  Download,
  Setting
} from '@element-plus/icons-vue'
import ResultPanel from '@/components/console/ResultPanel.vue'
import ChatInterface from '@/components/console/ChatInterface.vue'
import ResourcePanel from '@/components/console/ResourcePanel.vue'

const router = useRouter()

// 状态
const selectedDocumentId = ref<string>('')

// 方法
const backToHome = () => {
  router.push('/')
}

const showHelp = () => {
  ElMessageBox.alert(
    `
    <div class="space-y-4">
      <div>
        <h3 class="font-semibold text-gray-900 mb-2">操作台使用指南</h3>
        <p class="text-gray-600">通过对话方式进行文档处理的全流程操作</p>
      </div>

      <div>
        <h4 class="font-medium text-gray-900 mb-1">左侧 - 结果展示</h4>
        <ul class="text-sm text-gray-600 space-y-1">
          <li>• 查看文档处理结果和分析报告</li>
          <li>• 支持多种格式导出（JSON、Markdown、HTML）</li>
          <li>• 显示处理统计和关键指标</li>
        </ul>
      </div>

      <div>
        <h4 class="font-medium text-gray-900 mb-1">中间 - 对话操作</h4>
        <ul class="text-sm text-gray-600 space-y-1">
          <li>• 通过自然语言上传文档和下达指令</li>
          <li>• 实时查看处理进度和状态</li>
          <li>• 支持快捷指令和文件拖拽上传</li>
        </ul>
      </div>

      <div>
        <h4 class="font-medium text-gray-900 mb-1">右侧 - 资源管理</h4>
        <ul class="text-sm text-gray-600 space-y-1">
          <li>• 管理已上传的文档和模板</li>
          <li>• 查看处理历史记录</li>
          <li>• 快速访问历史资源</li>
        </ul>
      </div>
    </div>
    `,
    '操作台帮助',
    {
      dangerouslyUseHTMLString: true,
      customClass: 'help-dialog',
      confirmButtonText: '知道了'
    }
  )
}

const handleDocumentProcessed = (documentId: string) => {
  selectedDocumentId.value = documentId
  ElMessage.success(`文档处理完成，结果已更新`)
}

const handleDocumentSelected = (documentId: string) => {
  selectedDocumentId.value = documentId
  ElMessage.info(`已选择文档，可在左侧查看结果`)
}

const clearConsole = () => {
  ElMessageBox.confirm(
    '确定要清空当前对话吗？此操作不可恢复。',
    '确认清空',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    selectedDocumentId.value = ''
    ElMessage.success('对话已清空')
  }).catch(() => {
    // 用户取消操作
  })
}

const exportSession = () => {
  ElMessage.info('导出会话功能开发中')
}

const showSettings = () => {
  ElMessage.info('设置功能开发中')
}
</script>

<style scoped>
.console-page {
  @apply flex flex-col;
}

.console-main {
  @apply flex-1;
}

:deep(.help-dialog) {
  max-width: 500px;
}

:deep(.help-dialog .el-message-box__content) {
  padding: 20px;
}
</style>
