import api from "./api";
import type { AgentStatusResponse } from "@/types/agent";

export const agentService = {
  // 获取智能体状态
  async getAgentStatus(): Promise<AgentStatusResponse> {
    const response = await api.get("/api/agents/status");
    return response.data;
  },

  // 获取智能体进度
  async getAgentProgress(agentId: string): Promise<any> {
    const response = await api.get(`/api/agents/${agentId}/progress`);
    return response.data;
  },

  // 获取所有智能体状态
  async getAllAgentsStatus(): Promise<AgentStatusResponse[]> {
    const response = await api.get("/api/agents");
    return response.data;
  },

  // 重启智能体
  async restartAgent(
    agentId: string
  ): Promise<{ success: boolean; message: string }> {
    const response = await api.post(`/api/agents/${agentId}/restart`);
    return response.data;
  },
};
