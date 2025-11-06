import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type { AgentStatus, AgentProgress } from "@/types/agent";

export const useAgentStore = defineStore("agent", () => {
  // 状态
  const agentStatus = ref<AgentStatus>("idle");
  const agentProgress = ref<AgentProgress | null>(null);
  const systemStatus = ref<"online" | "offline">("online");
  const currentStage = ref<string>("");

  // 计算属性
  const isProcessing = computed(
    () =>
      agentStatus.value === "processing" || agentStatus.value === "extracting"
  );

  const progressPercentage = computed(() => {
    if (!agentProgress.value) return 0;
    return Math.round(
      (agentProgress.value.currentStep / agentProgress.value.totalSteps) * 100
    );
  });

  // 操作
  const setAgentStatus = (status: AgentStatus) => {
    agentStatus.value = status;
  };

  const setAgentProgress = (progress: AgentProgress | null) => {
    agentProgress.value = progress;
  };

  const setSystemStatus = (status: "online" | "offline") => {
    systemStatus.value = status;
  };

  const setCurrentStage = (stage: string) => {
    currentStage.value = stage;
  };

  const checkSystemStatus = async () => {
    try {
      // 这里会调用API检查系统状态
      setSystemStatus("online");
    } catch (error) {
      setSystemStatus("offline");
    }
  };

  return {
    // 状态
    agentStatus,
    agentProgress,
    systemStatus,
    currentStage,

    // 计算属性
    isProcessing,
    progressPercentage,

    // 操作
    setAgentStatus,
    setAgentProgress,
    setSystemStatus,
    setCurrentStage,
    checkSystemStatus,
  };
});
