<template>
  <div class="chat-interface h-full flex flex-col">
    <!-- 对话标题 -->
    <div class="chat-header border-b border-gray-200 px-6 py-4">
      <h2 class="text-lg font-semibold text-gray-900">智能助手</h2>
      <p class="text-sm text-gray-500 mt-1">
        通过对话上传文档、下达指令、获取结果
      </p>
    </div>

    <!-- 对话消息区域 -->
    <div ref="messagesContainer" class="messages-area flex-1 overflow-y-auto p-6 space-y-4">
      <div
        v-for="message in messages"
        :key="message.id"
        :class="[
          'message',
          message.type === 'user' ? 'user-message' : 'assistant-message'
        ]"
      >
        <div class="message-avatar">
          <div
            :class="[
              'w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium',
              message.type === 'user'
                ? 'bg-blue-500'
                : 'bg-green-500'
            ]"
          >
            {{ message.type === 'user' ? '我' : 'AI' }}
          </div>
        </div>
        <div class="message-content">
          <div class="message-bubble">
            <!-- 文本消息 -->
            <div v-if="message.contentType === 'text'" class="text-content">
              {{ message.content }}
            </div>

            <!-- 文件上传消息 -->
            <div v-if="message.contentType === 'file'" class="file-content">
              <div class="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <el-icon class="text-blue-600"><Document /></el-icon>
                </div>
                <div class="flex-1">
                  <p class="font-medium text-gray-900">{{ message.content.name }}</p>
                  <p class="text-sm text-gray-500">
                    {{ formatFileSize(message.content.size) }} • {{ message.content.type }}
                  </p>
                </div>
                <el-tag :type="getFileStatusType(message.content.status)">
                  {{ getFileStatusText(message.content.status) }}
                </el-tag>
              </div>
            </div>

            <!-- 处理进度消息 -->
            <div v-if="message.contentType === 'progress'" class="progress-content">
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <span class="font-medium text-gray-900">{{ message.content.stage }}</span>
                  <span class="text-sm text-gray-500">{{ message.content.progress }}%</span>
                </div>
                <el-progress
                  :percentage="message.content.progress"
                  :status="getProgressStatus(message.content.status)"
                  :show-text="false"
                />
                <p class="text-sm text-gray-500">{{ message.content.description }}</p>
              </div>
            </div>

            <!-- 结果消息 -->
            <div v-if="message.contentType === 'result'" class="result-content">
              <div class="bg-green-50 border border-green-200 rounded-lg p-4">
                <div class="flex items-center space-x-2 mb-2">
                  <el-icon class="text-green-600"><SuccessFilled /></el-icon>
                  <span class="font-medium text-green-900">处理完成</span>
                </div>
                <p class="text-sm text-green-700 mb-3">{{ message.content.summary }}</p>
                <div class="flex space-x-2">
                  <el-button size="small" @click="viewDetails(message.content.documentId)">
                    查看详情
                  </el-button>
                  <el-button size="small" @click="exportResult(message.content)">
                    导出结果
                  </el-button>
                </div>
              </div>
            </div>

            <!-- 错误消息 -->
            <div v-if="message.contentType === 'error'" class="error-content">
              <div class="bg-red-50 border border-red-200 rounded-lg p-4">
                <div class="flex items-center space-x-2">
                  <el-icon class="text-red-600"><WarningFilled /></el-icon>
                  <span class="font-medium text-red-900">处理失败</span>
                </div>
                <p class="text-sm text-red-700 mt-1">{{ message.content.message }}</p>
              </div>
            </div>

            <!-- 时间戳 -->
            <div class="message-time text-xs text-gray-400 mt-2">
              {{ formatTime(message.timestamp) }}
            </div>
          </div>
        </div>
      </div>

      <!-- 加载指示器 -->
      <div v-if="isLoading" class="assistant-message">
        <div class="message-avatar">
          <div class="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white text-sm font-medium">
            AI
          </div>
        </div>
        <div class="message-content">
          <div class="message-bubble">
            <div class="flex items-center space-x-2">
              <div class="flex space-x-1">
                <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
                <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
              </div>
              <span class="text-sm text-gray-500">正在处理...</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 输入区域 -->
    <div class="input-area border-t border-gray-200 p-4">
      <div class="flex space-x-3">
        <!-- 文件上传按钮 -->
        <el-upload
          ref="fileUploadRef"
          class="inline-block"
          :auto-upload="false"
          :show-file-list="false"
          :on-change="handleFileSelect"
          :accept="allowedFileTypes"
        >
          <el-button :icon="UploadFilled" size="large">
            上传文件
          </el-button>
        </el-upload>

        <!-- 文本输入框 -->
        <div class="flex-1">
          <el-input
            ref="inputRef"
            v-model="inputText"
            placeholder="输入指令或问题..."
            size="large"
            :disabled="isLoading"
            @keyup.enter="sendMessage"
          >
            <template #append>
              <el-button
                :icon="Promotion"
                :loading="isLoading"
                @click="sendMessage"
              >
                发送
              </el-button>
            </template>
          </el-input>
        </div>
      </div>

      <!-- 快捷指令 -->
      <div class="mt-3 flex flex-wrap gap-2">
        <el-button
          v-for="command in quickCommands"
          :key="command.text"
          size="small"
          text
          @click="useQuickCommand(command)"
        >
          {{ command.text }}
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Document,
  UploadFilled,
  Promotion,
  SuccessFilled,
  WarningFilled
} from '@element-plus/icons-vue'
import { useDocumentStore } from '@/stores/document'
import { documentService } from '@/services/document'
import { formatFileSize } from '@/utils/file'

const router = useRouter()
const documentStore = useDocumentStore()

// Refs
const messagesContainer = ref<HTMLElement>()
const inputRef = ref()
const fileUploadRef = ref()
const inputText = ref('')
const isLoading = ref(false)

// 配置
const allowedFileTypes = '.pdf,.docx,.xlsx'

// 消息数据
const messages = ref<Array<{
  id: string
  type: 'user' | 'assistant'
  contentType: 'text' | 'file' | 'progress' | 'result' | 'error'
  content: any
  timestamp: Date
}>>([])

// 快捷指令
const quickCommands = [
  { text: '分析文档内容', action: 'analyze' },
  { text: '提取关键词', action: 'extract_keywords' },
  { text: '生成摘要', action: 'generate_summary' },
  { text: '匹配模板', action: 'match_template' },
]

// 生命周期
onMounted(() => {
  // 添加欢迎消息
  addMessage({
    type: 'assistant',
    contentType: 'text',
    content: '您好！我是您的文档处理助手。您可以上传文档，或者告诉我您想要做什么。'
  })
})

// 方法
const addMessage = (message: Omit<typeof messages.value[0], 'id' | 'timestamp'>) => {
  messages.value.push({
    id: Date.now().toString(),
    timestamp: new Date(),
    ...message
  })
  scrollToBottom()
}

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

const sendMessage = async () => {
  const text = inputText.value.trim()
  if (!text || isLoading.value) return

  // 添加用户消息
  addMessage({
    type: 'user',
    contentType: 'text',
    content: text
  })

  inputText.value = ''
  isLoading.value = true

  try {
    // 模拟 AI 响应
    await simulateAIResponse(text)
  } catch (error) {
    addMessage({
      type: 'assistant',
      contentType: 'error',
      content: { message: '处理请求时发生错误' }
    })
  } finally {
    isLoading.value = false
  }
}

const handleFileSelect = (file: any) => {
  if (!file.raw) return

  // 验证文件类型
  const allowedTypes = ['.pdf', '.docx', '.xlsx']
  const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase()

  if (!allowedTypes.includes(fileExtension)) {
    ElMessage.error('不支持的文件格式，请上传 PDF、DOCX 或 Excel 文件')
    return
  }

  // 验证文件大小
  if (file.size && file.size > 10 * 1024 * 1024) {
    ElMessage.error('文件大小不能超过 10MB')
    return
  }

  // 添加文件消息
  addMessage({
    type: 'user',
    contentType: 'file',
    content: {
      name: file.name,
      size: file.size,
      type: fileExtension.replace('.', '').toUpperCase(),
      status: 'uploaded'
    }
  })

  // 上传并处理文件
  uploadAndProcessFile(file.raw)
}

const uploadAndProcessFile = async (file: File) => {
  try {
    // 显示上传进度
    addMessage({
      type: 'assistant',
      contentType: 'progress',
      content: {
        stage: '文件上传',
        progress: 0,
        status: 'processing',
        description: '正在上传文件...'
      }
    })

    // 上传文件
    const document = await documentService.uploadDocument(file, (progress) => {
      // 更新进度消息
      const progressMessage = messages.value[messages.value.length - 1]
      if (progressMessage.contentType === 'progress') {
        progressMessage.content.progress = progress
      }
    })

    // 更新文件状态
    const fileMessage = messages.value.find(m =>
      m.contentType === 'file' && m.content.name === file.name
    )
    if (fileMessage) {
      fileMessage.content.status = 'uploaded'
    }

    // 开始处理
    addMessage({
      type: 'assistant',
      contentType: 'progress',
      content: {
        stage: '文档处理',
        progress: 0,
        status: 'processing',
        description: '智能体正在分析文档内容...'
      }
    })

    await documentService.processDocument(document.id)

    // 获取处理结果
    const result = await documentService.getDocumentResult(document.id)

    // 显示结果
    addMessage({
      type: 'assistant',
      contentType: 'result',
      content: {
        summary: `文档处理完成！提取了 ${result.extractedText?.length || 0} 个字符，识别了 ${result.semanticAnalysis?.keywords?.length || 0} 个关键词。`,
        documentId: document.id
      }
    })

    // 添加到文档存储
    documentStore.addDocument(document)

  } catch (error) {
    addMessage({
      type: 'assistant',
      contentType: 'error',
      content: { message: `文件处理失败: ${error}` }
    })
  }
}

const simulateAIResponse = async (userInput: string) => {
  // 模拟 AI 处理时间
  await new Promise(resolve => setTimeout(resolve, 1000))

  // 根据用户输入生成响应
  let response = ''
  if (userInput.includes('分析') || userInput.includes('analyze')) {
    response = '我将对文档进行全面的分析，包括内容提取、语义理解和结构分析。'
  } else if (userInput.includes('关键词') || userInput.includes('keyword')) {
    response = '我将从文档中提取关键术语和重要概念，帮助您快速理解文档核心内容。'
  } else if (userInput.includes('摘要') || userInput.includes('summary')) {
    response = '我将生成文档的简明摘要，突出主要内容要点。'
  } else if (userInput.includes('模板') || userInput.includes('template')) {
    response = '我将根据文档内容匹配最适合的解决方案模板。'
  } else {
    response = '我理解您的需求。请上传文档，或者告诉我更具体的处理要求。'
  }

  addMessage({
    type: 'assistant',
    contentType: 'text',
    content: response
  })
}

const useQuickCommand = (command: typeof quickCommands[0]) => {
  inputText.value = command.text
  sendMessage()
}

const viewDetails = (documentId: string) => {
  router.push(`/results/${documentId}`)
}

const exportResult = (result: any) => {
  // 这里可以实现导出逻辑
  ElMessage.info('导出功能开发中')
}

// 工具函数
const getFileStatusType = (status: string) => {
  const types: Record<string, any> = {
    uploaded: 'success',
    uploading: 'warning',
    failed: 'danger'
  }
  return types[status] || 'info'
}

const getFileStatusText = (status: string) => {
  const texts: Record<string, string> = {
    uploaded: '已上传',
    uploading: '上传中',
    failed: '失败'
  }
  return texts[status] || status
}

const getProgressStatus = (status: string) => {
  const statusMap: Record<string, any> = {
    processing: undefined,
    completed: 'success',
    failed: 'exception'
  }
  return statusMap[status] || undefined
}

const formatTime = (date: Date) => {
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<style scoped>
.chat-interface {
  @apply bg-white rounded-lg shadow-sm;
}

.messages-area {
  @apply bg-gray-50;
}

.message {
  @apply flex items-start space-x-3;
}

.user-message {
  @apply flex-row-reverse space-x-reverse;
}

.message-avatar {
  @apply flex-shrink-0;
}

.message-content {
  @apply flex-1 max-w-[70%];
}

.message-bubble {
  @apply p-4 rounded-2xl;
}

.user-message .message-bubble {
  @apply bg-blue-500 text-white;
}

.assistant-message .message-bubble {
  @apply bg-white border border-gray-200;
}

.message-time {
  @apply text-right;
}

.user-message .message-time {
  @apply text-blue-100;
}

.assistant-message .message-time {
  @apply text-gray-400;
}
</style>
