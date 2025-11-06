import { createRouter, createWebHistory } from "vue-router";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      name: "Home",
      component: () => import("@/pages/HomePage.vue"),
      meta: { title: "首页" },
    },
    {
      path: "/console",
      name: "Console",
      component: () => import("@/pages/ConsolePage.vue"),
      meta: { title: "智能操作台" },
    },
    {
      path: "/upload",
      name: "Upload",
      component: () => import("@/pages/UploadPage.vue"),
      meta: { title: "文档上传" },
    },
    {
      path: "/processing/:id?",
      name: "Processing",
      component: () => import("@/pages/ProcessingPage.vue"),
      meta: { title: "处理状态" },
    },
    {
      path: "/results/:id?",
      name: "Results",
      component: () => import("@/pages/ResultsPage.vue"),
      meta: { title: "结果展示" },
    },
    {
      path: "/templates",
      name: "Templates",
      component: () => import("@/pages/TemplatesPage.vue"),
      meta: { title: "模板管理" },
    },
    {
      path: "/:pathMatch(.*)*",
      name: "NotFound",
      component: () => import("@/pages/NotFoundPage.vue"),
      meta: { title: "页面未找到" },
    },
  ],
});

// 路由守卫 - 设置页面标题
router.beforeEach((to, from, next) => {
  document.title = to.meta.title
    ? `${to.meta.title} - 多智能体文档处理系统`
    : "多智能体文档处理系统";
  next();
});

export default router;
