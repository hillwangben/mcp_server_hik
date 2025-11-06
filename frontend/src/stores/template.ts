import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type { Template, TemplateMatch } from "@/types/template";

export const useTemplateStore = defineStore("template", () => {
  // 状态
  const templates = ref<Template[]>([]);
  const currentTemplate = ref<Template | null>(null);
  const templateMatches = ref<TemplateMatch[]>([]);
  const isLoading = ref(false);

  // 计算属性
  const predefinedTemplates = computed(() =>
    templates.value.filter((template) => template.type === "predefined")
  );

  const customTemplates = computed(() =>
    templates.value.filter((template) => template.type === "custom")
  );

  // 操作
  const addTemplate = (template: Template) => {
    templates.value.push(template);
  };

  const removeTemplate = (id: string) => {
    const index = templates.value.findIndex((template) => template.id === id);
    if (index !== -1) {
      templates.value.splice(index, 1);
    }
  };

  const setCurrentTemplate = (template: Template | null) => {
    currentTemplate.value = template;
  };

  const setTemplateMatches = (matches: TemplateMatch[]) => {
    templateMatches.value = matches;
  };

  const setLoading = (loading: boolean) => {
    isLoading.value = loading;
  };

  return {
    // 状态
    templates,
    currentTemplate,
    templateMatches,
    isLoading,

    // 计算属性
    predefinedTemplates,
    customTemplates,

    // 操作
    addTemplate,
    removeTemplate,
    setCurrentTemplate,
    setTemplateMatches,
    setLoading,
  };
});
