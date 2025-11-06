<template>
  <div class="space-y-8">
    <!-- 页面标题 -->
    <div class="text-center">
      <h1 class="text-3xl font-bold text-gray-900 mb-4">文档上传</h1>
      <p class="text-lg text-gray-600">
        上传您的文档，多智能体系统将自动处理和分析内容
      </p>
    </div>

    <!-- 上传区域 -->
    <div class="card">
      <el-upload
        ref="uploadRef"
        class="upload-area"
        drag
        multiple
        :auto-upload="false"
        :on-change="handleFileChange"
        :on-remove="handleFileRemove"
        :file-list="fileList"
        :accept="allowedFileTypes"
        :limit="10"
      >
        <div class="upload-content">
          <el-icon class="upload-icon"><UploadFilled /></el-icon>
          <div class="upload-text">
            <p class="upload-title">拖拽文件到此处，或<em>点击上传</em></p>
            <p class="upload-description">
              支持 {{ allowedFileTypesDisplay }} 格式，单个文件不超过 10MB
            </p>
          </div>
        </div>
      </el-upload>

      <!-- 文件列表 -->
      <div v-if="fileList.length > 0" class="mt-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">待上传文件</h3>
        <div class="space-y-3">
          <div v-for="file in fileList" :key="file.uid" class="file-item">
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-3">
                <div
                  class="w-8 h-8 bg-gray-100 rounded flex items-center justify-center"
                >
                  <el-icon><Document /></el-icon>
                </div>
                <div>
                  <p class="font-medium text-gray-900">{{ file.name }}</p>
                  <p class="text-sm text-gray-500">
                    {{ formatFileSize(file.size || 0) }}
                  </p>
                </div>
              </div>
              <div class="flex items-center space-x-2">
                <el-button
                  size="small"
                  type="danger"
                  text
                  @click="handleFileRemove(file)"
                >
                  删除
                </el-button>
              </div>
            </div>
          </div>
        </div>

        <!-- 上传按钮 -->
        <div class="mt-6 flex justify-end space-x-3">
          <el-button @click="clearFiles">清空列表</el-button>
          <el-button
            type="primary"
            :loading="isUploading"
            @click="handleUpload"
          >
            {{ isUploading ? "上传中..." : "开始上传" }}
          </el-button>
        </div>
      </div>
    </div>

    <!-- 上传进度 -->
    <div v-if="uploadProgress" class="card">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">上传进度</h3>
      <div class="space-y-4">
        <div
          v-for="progress in uploadProgress"
          :key="progress.documentId"
          class="progress-item"
        >
          <div class="flex items-center justify-between mb-2">
            <span class="font-medium text-gray-900">{{
              progress.fileName
            }}</span>
            <span class="text-sm text-gray-500">{{ progress.progress }}%</span>
          </div>
          <el-progress
            :percentage="progress.progress"
            :status="getProgressStatus(progress.status)"
            :show-text="false"
          />
          <div class="flex justify-between text-xs text-gray-500 mt-1">
            <span>{{ getStatusText(progress.status) }}</span>
            <span v-if="progress.currentStage">{{
              progress.currentStage
            }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 支持的文件格式 -->
    <div class="card">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">支持的文件格式</h3>
      <div class="grid md:grid-cols-3 gap-6">
        <div
          v-for="format in supportedFormats"
          :key="format.type"
          class="format-item"
        >
          <div
            class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-3"
          >
            <component :is="format.icon" class="w-6 h-6 text-blue-600" />
          </div>
          <h4 class="font-medium text-gray-900 mb-1">{{ format.name }}</h4>
          <p class="text-sm text-gray-600">{{ format.description }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { ElMessage, ElUpload, type UploadFile } from "element-plus";
import { UploadFilled, Document } from "@element-plus/icons-vue";
import { useDocumentStore } from "@/stores/document";
import { documentService } from "@/services/document";
import { formatFileSize } from "@/utils/file";

const router = useRouter();
const documentStore = useDocumentStore();
const uploadRef = ref<InstanceType<typeof ElUpload>>();

// 状态
const fileList = ref<UploadFile[]>([]);
const isUploading = ref(false);
const uploadProgress = ref<any[]>([]);

// 配置
const allowedFileTypes = ".pdf,.docx,.xlsx";
const allowedFileTypesDisplay = "PDF、DOCX、Excel";

// 支持的文件格式
const supportedFormats = [
  {
    type: "pdf",
    name: "PDF 文档",
    description: "支持文本提取、表格识别和图像处理",
    icon: Document,
  },
  {
    type: "docx",
    name: "Word 文档",
    description: "支持段落、表格和图片内容提取",
    icon: Document,
  },
  {
    type: "xlsx",
    name: "Excel 表格",
    description: "支持工作表、公式和数据透视表分析",
    icon: Document,
  },
];

// 事件处理
const handleFileChange = (file: UploadFile) => {
  if (!file.raw) return;

  // 验证文件类型
  const allowedTypes = [".pdf", ".docx", ".xlsx"];
  const fileExtension = "." + file.name.split(".").pop()?.toLowerCase();

  if (!allowedTypes.includes(fileExtension)) {
    ElMessage.error("不支持的文件格式，请上传 PDF、DOCX 或 Excel 文件");
    uploadRef.value?.handleRemove(file);
    return;
  }

  // 验证文件大小
  if (file.size && file.size > 10 * 1024 * 1024) {
    ElMessage.error("文件大小不能超过 10MB");
    uploadRef.value?.handleRemove(file);
    return;
  }
};

const handleFileRemove = (file: UploadFile) => {
  const index = fileList.value.findIndex((f) => f.uid === file.uid);
  if (index !== -1) {
    fileList.value.splice(index, 1);
  }
};

const clearFiles = () => {
  fileList.value = [];
};

const handleUpload = async () => {
  if (fileList.value.length === 0) {
    ElMessage.warning("请选择要上传的文件");
    return;
  }

  isUploading.value = true;
  uploadProgress.value = fileList.value.map((file) => ({
    documentId: "",
    fileName: file.name,
    progress: 0,
    status: "uploading" as const,
    currentStage: "准备上传",
  }));

  try {
    const uploadPromises = fileList.value.map(async (file, index) => {
      if (!file.raw) return;

      try {
        // 更新进度
        uploadProgress.value[index].currentStage = "上传中";

        // 上传文件
        const document = await documentService.uploadDocument(
          file.raw,
          (progress) => {
            uploadProgress.value[index].progress = progress;
          }
        );

        // 更新进度
        uploadProgress.value[index].documentId = document.id;
        uploadProgress.value[index].progress = 100;
        uploadProgress.value[index].status = "completed";
        uploadProgress.value[index].currentStage = "上传完成";

        // 添加到文档存储
        documentStore.addDocument(document);

        // 开始处理
        await documentService.processDocument(document.id);

        ElMessage.success(`文件 ${file.name} 上传成功，开始处理`);

        // 跳转到处理页面
        if (index === fileList.value.length - 1) {
          router.push(`/processing/${document.id}`);
        }
      } catch (error) {
        uploadProgress.value[index].status = "failed";
        uploadProgress.value[index].currentStage = "上传失败";
        ElMessage.error(`文件 ${file.name} 上传失败: ${error}`);
      }
    });

    await Promise.all(uploadPromises);
  } catch (error) {
    ElMessage.error("上传过程中发生错误");
  } finally {
    isUploading.value = false;
  }
};

// 工具函数
const getProgressStatus = (status: string) => {
  const statusMap: Record<string, any> = {
    uploading: undefined,
    completed: "success",
    failed: "exception",
  };
  return statusMap[status] || undefined;
};

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    uploading: "上传中",
    completed: "已完成",
    failed: "失败",
  };
  return textMap[status] || status;
};
</script>

<style scoped>
.upload-area {
  @apply w-full;
}

.upload-content {
  @apply flex flex-col items-center justify-center p-8;
}

.upload-icon {
  @apply w-12 h-12 text-blue-400 mb-4;
}

.upload-title {
  @apply text-lg font-medium text-gray-900 mb-2;
}

.upload-title em {
  @apply text-blue-600 not-italic;
}

.upload-description {
  @apply text-sm text-gray-500;
}

.file-item {
  @apply p-4 border border-gray-200 rounded-lg;
}

.progress-item {
  @apply p-4 border border-gray-200 rounded-lg;
}

.format-item {
  @apply text-center;
}
</style>
