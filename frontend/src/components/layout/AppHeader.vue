<template>
  <header class="bg-white shadow-sm border-b border-gray-200">
    <div class="page-container">
      <div class="flex items-center justify-between h-16">
        <!-- Logo -->
        <div class="flex items-center space-x-3">
          <div
            class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center"
          >
            <Document class="w-5 h-5 text-white" />
          </div>
          <h1 class="text-xl font-bold text-gray-900">多智能体文档处理系统</h1>
        </div>

        <!-- 导航菜单 -->
        <nav class="hidden md:flex space-x-8">
          <router-link
            v-for="item in navigation"
            :key="item.name"
            :to="item.to"
            class="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
            :class="{ 'text-blue-600 bg-blue-50': $route.path === item.to }"
          >
            {{ item.name }}
          </router-link>
        </nav>

        <!-- 移动端菜单按钮 -->
        <div class="md:hidden">
          <button
            @click="isMobileMenuOpen = !isMobileMenuOpen"
            class="text-gray-600 hover:text-blue-600 p-2 rounded-md"
          >
            <Menu class="w-6 h-6" />
          </button>
        </div>
      </div>

      <!-- 移动端菜单 -->
      <div
        v-if="isMobileMenuOpen"
        class="md:hidden border-t border-gray-200 py-2"
      >
        <div class="flex flex-col space-y-1">
          <router-link
            v-for="item in navigation"
            :key="item.name"
            :to="item.to"
            @click="isMobileMenuOpen = false"
            class="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
            :class="{ 'text-blue-600 bg-blue-50': $route.path === item.to }"
          >
            {{ item.name }}
          </router-link>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { Document, Menu } from "@element-plus/icons-vue";

const isMobileMenuOpen = ref(false);

const navigation = [
  { name: "首页", to: "/" },
  { name: "上传文档", to: "/upload" },
  { name: "处理状态", to: "/processing" },
  { name: "结果展示", to: "/results" },
  { name: "模板管理", to: "/templates" },
];
</script>
