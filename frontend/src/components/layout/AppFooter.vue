<template>
  <footer class="bg-white border-t border-gray-200 mt-auto">
    <div class="page-container">
      <div class="py-8">
        <div class="flex flex-col md:flex-row justify-between items-center">
          <!-- 版权信息 -->
          <div class="text-center md:text-left mb-4 md:mb-0">
            <p class="text-sm text-gray-600">
              &copy; 2024 多智能体文档处理系统. 保留所有权利.
            </p>
          </div>

          <!-- 系统状态 -->
          <div class="flex items-center space-x-4">
            <div class="flex items-center space-x-2">
              <div
                class="w-2 h-2 rounded-full"
                :class="
                  systemStatus === 'online' ? 'bg-green-500' : 'bg-red-500'
                "
              ></div>
              <span class="text-sm text-gray-600">
                {{ systemStatus === "online" ? "系统在线" : "系统离线" }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useAgentStore } from "@/stores/agent";

const agentStore = useAgentStore();
const systemStatus = ref<"online" | "offline">("online");

onMounted(async () => {
  try {
    await agentStore.checkSystemStatus();
    systemStatus.value = "online";
  } catch (error) {
    systemStatus.value = "offline";
  }
});
</script>
