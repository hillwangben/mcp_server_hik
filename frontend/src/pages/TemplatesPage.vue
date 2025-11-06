<template>
  <div class="space-y-8">
    <!-- 页面标题 -->
    <div class="text-center">
      <h1 class="text-3xl font-bold text-gray-900 mb-4">模板管理</h1>
      <p class="text-lg text-gray-600">
        管理预定义模板和自定义模板，优化解决方案生成
      </p>
    </div>

    <!-- 模板上传 -->
    <div class="card">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">上传模板</h3>
      <el-upload
        class="upload-area"
        drag
        :auto-upload="false"
        :on-change="handleTemplateChange"
        :accept="'.json,.yaml,.xml'"
      >
        <div class="upload-content">
          <el-icon class="upload-icon"><UploadFilled /></el-icon>
          <div class="upload-text">
            <p class="upload-title">拖拽模板文件到此处，或<em>点击上传</em></p>
            <p class="upload-description">
              支持 JSON、YAML、XML 格式的模板文件
            </p>
          </div>
        </div>
      </el-upload>

      <!-- 模板信息表单 -->
      <div v-if="templateFile" class="mt-6">
        <el-form :model="templateForm" label-width="100px">
          <el-form-item label="模板名称">
            <el-input v-model="templateForm.name" placeholder="输入模板名称" />
          </el-form-item>
          <el-form-item label="模板描述">
            <el-input
              v-model="templateForm.description"
              type="textarea"
              :rows="3"
              placeholder="输入模板描述"
            />
          </el-form-item>
          <el-form-item label="分类">
            <el-select v-model="templateForm.category" placeholder="选择分类">
              <el-option label="报告类" value="report" />
              <el-option label="分析类" value="analysis" />
              <el-option label="总结类" value="summary" />
              <el-option label="其他" value="other" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="uploadTemplate"
              >上传模板</el-button
            >
            <el-button @click="cancelUpload">取消</el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>

    <!-- 模板库 -->
    <div class="card">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-semibold text-gray-900">模板库</h3>
        <el-input
          v-model="searchQuery"
          placeholder="搜索模板..."
          style="width: 300px"
          clearable
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </div>

      <!-- 预定义模板 -->
      <div class="mb-8">
        <h4 class="text-md font-semibold text-gray-900 mb-4">预定义模板</h4>
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="template in predefinedTemplates"
            :key="template.id"
            class="template-card"
          >
            <div class="template-header">
              <div
                class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center"
              >
                <el-icon class="text-blue-600"><Document /></el-icon>
              </div>
              <div class="flex-1 ml-3">
                <h5 class="font-medium text-gray-900">{{ template.name }}</h5>
                <p class="text-sm text-gray-500">{{ template.category }}</p>
              </div>
            </div>
            <p class="template-description">{{ template.description }}</p>
            <div class="template-footer">
              <el-tag size="small">{{ template.format.toUpperCase() }}</el-tag>
              <el-button size="small" text @click="previewTemplate(template)">
                预览
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- 自定义模板 -->
      <div>
        <h4 class="text-md font-semibold text-gray-900 mb-4">自定义模板</h4>
        <div
          v-if="customTemplates.length > 0"
          class="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <div
            v-for="template in customTemplates"
            :key="template.id"
            class="template-card"
          >
            <div class="template-header">
              <div
                class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center"
              >
                <el-icon class="text-green-600"><DocumentAdd /></el-icon>
              </div>
              <div class="flex-1 ml-3">
                <h5 class="font-medium text-gray-900">{{ template.name }}</h5>
                <p class="text-sm text-gray-500">{{ template.category }}</p>
              </div>
            </div>
            <p class="template-description">{{ template.description }}</p>
            <div class="template-footer">
              <el-tag size="small" type="success">{{
                template.format.toUpperCase()
              }}</el-tag>
              <div class="flex space-x-1">
                <el-button size="small" text @click="previewTemplate(template)">
                  预览
                </el-button>
                <el-button
                  size="small"
                  text
                  type="danger"
                  @click="deleteTemplate(template)"
                >
                  删除
                </el-button>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="text-center py-8 text-gray-500">暂无自定义模板</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { ElMessage } from "element-plus";
import {
  UploadFilled,
  Search,
  Document,
  DocumentAdd,
} from "@element-plus/icons-vue";
import { useTemplateStore } from "@/stores/template";
import type { Template, TemplateUpload } from "@/types/template";

const templateStore = useTemplateStore();

// 状态
const templateFile = ref<File | null>(null);
const searchQuery = ref("");
const templateForm = ref({
  name: "",
  description: "",
  category: "",
});

// 计算属性
const predefinedTemplates = computed(() => {
  let templates = templateStore.predefinedTemplates;
  if (searchQuery.value) {
    templates = templates.filter(
      (template) =>
        template.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
        template.description
          .toLowerCase()
          .includes(searchQuery.value.toLowerCase())
    );
  }
  return templates;
});

const customTemplates = computed(() => {
  let templates = templateStore.customTemplates;
  if (searchQuery.value) {
    templates = templates.filter(
      (template) =>
        template.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
        template.description
          .toLowerCase()
          .includes(searchQuery.value.toLowerCase())
    );
  }
  return templates;
});

// 事件处理
const handleTemplateChange = (file: any) => {
  templateFile.value = file.raw;
  templateForm.value.name = file.name.replace(/\.[^/.]+$/, ""); // 移除扩展名
};

const uploadTemplate = async () => {
  if (!templateFile.value) {
    ElMessage.warning("请选择模板文件");
    return;
  }

  if (!templateForm.value.name || !templateForm.value.category) {
    ElMessage.warning("请填写模板名称和分类");
    return;
  }

  try {
    const templateData: TemplateUpload = {
      file: templateFile.value,
      name: templateForm.value.name,
      description: templateForm.value.description,
      category: templateForm.value.category,
    };

    // 这里调用API上传模板
    // await templateService.uploadTemplate(templateData)

    ElMessage.success("模板上传成功");
    cancelUpload();
  } catch (error) {
    ElMessage.error("模板上传失败");
  }
};

const cancelUpload = () => {
  templateFile.value = null;
  templateForm.value = {
    name: "",
    description: "",
    category: "",
  };
};

const previewTemplate = (template: Template) => {
  ElMessage.info(`预览模板: ${template.name}`);
  // 这里可以打开模板预览模态框
};

const deleteTemplate = (template: Template) => {
  ElMessage.warning(`删除模板: ${template.name}`);
  // 这里可以调用API删除模板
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

.template-card {
  @apply p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow;
}

.template-header {
  @apply flex items-start mb-3;
}

.template-description {
  @apply text-sm text-gray-600 mb-4 line-clamp-2;
}

.template-footer {
  @apply flex items-center justify-between;
}
</style>
