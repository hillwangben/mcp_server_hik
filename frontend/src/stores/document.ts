import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type {
  Document,
  DocumentStatus,
  UploadProgress,
} from "@/types/document";

export const useDocumentStore = defineStore("document", () => {
  // 状态
  const documents = ref<Document[]>([]);
  const currentDocument = ref<Document | null>(null);
  const uploadProgress = ref<UploadProgress | null>(null);
  const isLoading = ref(false);

  // 计算属性
  const recentDocuments = computed(() =>
    documents.value
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 5)
  );

  const processingDocuments = computed(() =>
    documents.value.filter(
      (doc) => doc.status === "uploading" || doc.status === "processing"
    )
  );

  // 操作
  const addDocument = (document: Document) => {
    documents.value.push(document);
  };

  const updateDocumentStatus = (
    id: string,
    status: DocumentStatus,
    progress?: number
  ) => {
    const document = documents.value.find((doc) => doc.id === id);
    if (document) {
      document.status = status;
      if (progress !== undefined) {
        document.progress = progress;
      }
      document.updatedAt = new Date().toISOString();
    }
  };

  const setCurrentDocument = (document: Document | null) => {
    currentDocument.value = document;
  };

  const setUploadProgress = (progress: UploadProgress | null) => {
    uploadProgress.value = progress;
  };

  const setLoading = (loading: boolean) => {
    isLoading.value = loading;
  };

  // 清空状态
  const clearState = () => {
    documents.value = [];
    currentDocument.value = null;
    uploadProgress.value = null;
    isLoading.value = false;
  };

  return {
    // 状态
    documents,
    currentDocument,
    uploadProgress,
    isLoading,

    // 计算属性
    recentDocuments,
    processingDocuments,

    // 操作
    addDocument,
    updateDocumentStatus,
    setCurrentDocument,
    setUploadProgress,
    setLoading,
    clearState,
  };
});
