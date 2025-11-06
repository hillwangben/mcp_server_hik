<template>
  <div class="space-y-8">
    <!-- 页面标题 -->
    <div class="text-center">
      <h1 class="text-3xl font-bold text-gray-900 mb-4">处理状态</h1>
      <p class="text-lg text-gray-600">实时监控多智能体系统的文档处理进度</p>
    </div>

    <!-- 文档信息 -->
    <div v-if="currentDocument" class="card">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <div
            class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center"
          >
            <component
              :is="getFileIcon(currentDocument.type)"
              class="w-6 h-6 text-blue-600"
            />
          </div>
          <div>
            <h2 class="text-xl font-semibold text-gray-900">
              {{ currentDocument.name }}
            </h2>
            <p class="text-gray-500">
              {{ formatFileSize(currentDocument.size) }} •
              {{ formatDate(currentDocument.uploadedAt) }}
            </p>
          </div>
        </div>
        <el-tag :type="getStatusType(currentDocument.status)" size="large">
          {{ getStatusText(currentDocument.status) }}
        </el-tag>
      </div>
    </div>

    <!-- 整体进度 -->
    <div class="card">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">处理进度</h3>
      <div class="space-y-4">
        <div class="flex justify-between items-center">
          <span class="text-gray-700">整体进度</span>
          <span class="text-blue-600 font-medium"
            >{{ progressPercentage }}%</span
          >
        </div>
        <el-progress
          :percentage="progressPercentage"
          :show-text="false"
          :stroke-width="8"
        />
        <div class="flex justify-between text-sm text-gray-500">
          <span>开始时间: {{ startTime }}</span>
          <span v-if="estimatedTime">预计剩余: {{ estimatedTime }}</span>
        </div>
      </div>
    </div>

    <!-- 智能体执行状态 -->
    <div class="card">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">智能体执行状态</h3>
      <div class="space-y-4">
        <div v-for="agent in agentStages" :key="agent.name" class="agent-stage">
          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center space-x-3">
              <div
                class="w-3 h-3 rounded-full"
                :class="getAgentStatusColor(agent.status)"
              ></div>
              <span class="font-medium text-gray-900">{{ agent.name }}</span>
            </div>
            <el-tag :type="getAgentStatusType(agent.status)" size="small">
              {{ getAgentStatusText(agent.status) }}
            </el-tag>
          </div>

          <!-- 阶段进度 -->
          <div
            v-if="agent.stages && agent.stages.length > 0"
            class="ml-6 space-y-3"
          >
            <div
              v-for="stage in agent.stages"
              :key="stage.name"
              class="stage-item"
            >
              <div class="flex items-center justify-between mb-1">
                <span class="text-sm text-gray-700">{{ stage.name }}</span>
                <span class="text-xs text-gray-500">{{ stage.progress }}%</span>
              </div>
              <el-progress
                :percentage="stage.progress"
                :show-text="false"
                :stroke-width="6"
              />
              <div class="flex justify-between text-xs text-gray-500 mt-1">
                <span>{{ stage.description }}</span>
                <span v-if="stage.duration">{{ stage.duration }}</span>
              </div>
            </div>
          </div>

          <!-- 对话交互空间 -->
          <div v-if="agent.status === 'running'" class="mt-4 ml-6">
            <div class="bg-gray-50 rounded-lg p-4">
              <h4 class="text-sm font-medium text-gray-900 mb-2">智能体对话</h4>
              <div class="space-y-2 max-h-32 overflow-y-auto">
                <div
                  v-for="log in agent.logs"
                  :key="log.timestamp"
                  class="text-xs"
                  :class="getLogColor(log.level)"
                >
                  <span class="font-medium">{{ log.agent }}:</span>
                  {{ log.message }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 处理时间线 -->
    <div class="card">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">处理时间线</h3>
      <div class="space-y-4">
        <div
          v-for="timeline in processingTimeline"
          :key="timeline.stage"
          class="timeline-item"
        >
          <div class="flex items-start space-x-4">
            <div
              class="w-3 h-3 rounded-full mt-1.5"
              :class="timeline.completed ? 'bg-green-500' : 'bg-gray-300'"
            ></div>
            <div class="flex-1">
              <div class="flex items-center justify-between">
                <span class="font-medium text-gray-900">{{
                  timeline.stage
                }}</span>
                <span class="text-sm text-gray-500">{{ timeline.time }}</span>
              </div>
              <p class="text-sm text-gray-600 mt-1">
                {{ timeline.description }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="flex justify-center space-x-4">
      <el-button
        v-if="currentDocument?.status === 'completed'"
        type="primary"
        @click="viewResults"
      >
        查看结果
      </el-button>
      <el-button @click="goBack">返回上传</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useDocumentStore } from "@/stores/document";
import { useAgentStore } from "@/stores/agent";
import { documentService } from "@/services/document";
import { formatFileSize } from "@/utils/file";

const route = useRoute();
const router = useRouter();
const documentStore = useDocumentStore();
const agentStore = useAgentStore();

// 状态
const currentDocument = ref<any>(null);
const startTime = ref("");
const estimatedTime = ref("");
const intervalId = ref<NodeJS.Timeout>();

// 计算属性
const progressPercentage = computed(() => {
  if (!currentDocument.value) return 0;
  return currentDocument.value.progress || 0;
});

// 智能体阶段数据（模拟数据）
const agentStages = ref([
  {
    name: "文档处理智能体",
    status: "completed",
    stages: [
      {
        name: "文件解析",
        progress: 100,
        description: "解析文档结构",
        duration: "15s",
      },
      {
        name: "内容提取",
        progress: 100,
        description: "提取文本和表格",
        duration: "30s",
      },
    ],
    logs: [
      {
        timestamp: "10:00:01",
        level: "info",
        agent: "文档处理",
        message: "开始解析PDF文档",
      },
      {
        timestamp: "10:00:16",
        level: "info",
        agent: "文档处理",
        message: "文档解析完成",
      },
    ],
  },
  {
    name: "内容理解智能体",
    status: "running",
    stages: [
      {
        name: "语义分析",
        progress: 75,
        description: "分析文档语义",
        duration: "25s",
      },
      {
        name: "关键词提取",
        progress: 60,
        description: "提取关键信息",
        duration: "20s",
      },
    ],
    logs: [
      {
        timestamp: "10:00:17",
        level: "info",
        agent: "内容理解",
        message: "开始语义分析",
      },
      {
        timestamp: "10:00:42",
        level: "info",
        agent: "内容理解",
        message: "语义分析完成75%",
      },
    ],
  },
  {
    name: "模板匹配智能体",
    status: "pending",
    stages: [
      {
        name: "模板检索",
        progress: 0,
        description: "检索可用模板",
        duration: "-",
      },
      {
        name: "匹配计算",
        progress: 0,
        description: "计算匹配度",
        duration: "-",
      },
    ],
    logs: [],
  },
]);

// 处理时间线（模拟数据）
const processingTimeline = ref([
  {
    stage: "文档上传",
    completed: true,
    time: "10:00:00",
    description: "文档上传成功",
  },
  {
    stage: "格式验证",
    completed: true,
    time: "10:00:05",
    description: "文件格式验证通过",
  },
  {
    stage: "内容提取",
    completed: true,
    time: "10:00:35",
    description: "文本和表格提取完成",
  },
  {
    stage: "语义分析",
    completed: false,
    time: "进行中",
    description: "正在分析文档语义",
  },
  {
    stage: "模板匹配",
    completed: false,
    time: "等待中",
    description: "等待语义分析完成",
  },
  {
    stage: "结果生成",
    completed: false,
    time: "等待中",
    description: "等待模板匹配完成",
  },
]);

// 生命周期
onMounted(async () => {
  await loadDocument();
  startTime.value = new Date().toLocaleTimeString("zh-CN");

  // 开始轮询状态更新
  intervalId.value = setInterval(updateStatus, 2000);
});

onUnmounted(() => {
  if (intervalId.value) {
    clearInterval(intervalId.value);
  }
});

// 方法
const loadDocument = async () => {
  const documentId = route.params.id as string;
  if (documentId) {
    try {
      currentDocument.value = await documentService.getDocumentStatus(
        documentId
      );
    } catch (error) {
      console.error("加载文档失败:", error);
    }
  }
};

const updateStatus = async () => {
  if (!currentDocument.value) return;

  try {
    const updatedDoc = await documentService.getDocumentStatus(
      currentDocument.value.id
    );
    currentDocument.value = updatedDoc;

    // 如果处理完成，跳转到结果页面
    if (updatedDoc.status === "completed") {
      clearInterval(intervalId.value);
      setTimeout(() => {
        viewResults();
      }, 1000);
    }
  } catch (error) {
    console.error("更新状态失败:", error);
  }
};

const viewResults = () => {
  if (currentDocument.value) {
    router.push(`/results/${currentDocument.value.id}`);
  }
};

const goBack = () => {
  router.push("/upload");
};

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

const getAgentStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    completed: "bg-green-500",
    running: "bg-blue-500",
    pending: "bg-gray-300",
    failed: "bg-red-500",
  };
  return colors[status] || "bg-gray-300";
};

const getAgentStatusType = (status: string) => {
  const types: Record<string, any> = {
    completed: "success",
    running: "warning",
    pending: "info",
    failed: "danger",
  };
  return types[status] || "info";
};

const getAgentStatusText = (status: string) => {
  const texts: Record<string, string> = {
    completed: "已完成",
    running: "执行中",
    pending: "等待中",
    failed: "失败",
  };
  return texts[status] || status;
};

const getLogColor = (level: string) => {
  const colors: Record<string, string> = {
    info: "text-gray-600",
    warning: "text-yellow-600",
    error: "text-red-600",
    debug: "text-blue-600",
  };
  return colors[level] || "text-gray-600";
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("zh-CN");
};
</script>

<style scoped>
.agent-stage {
  @apply p-4 border border-gray-200 rounded-lg;
}

.stage-item {
  @apply p-3 bg-gray-50 rounded;
}

.timeline-item {
  @apply p-3 border-l-2 border-gray-200;
}
</style>
