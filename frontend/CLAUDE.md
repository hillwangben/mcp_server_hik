# CLAUDE.md

本文档为 Claude Code (claude.ai/code) 在 frontend 目录中工作时提供指导。

## 前端项目概述

这是多智能体协同系统的前端应用，基于 Vue.js 构建，提供文档上传、处理和结果可视化的用户界面。

## 技术栈

- **Vue 3**: 渐进式 JavaScript 框架
- **TypeScript**: 类型安全的 JavaScript 超集
- **Vite**: 快速构建工具
- **Vue Router**: 路由管理
- **Pinia**: 状态管理
- **Element Plus**: UI 组件库
- **Axios**: HTTP 客户端
- **Tailwind CSS**: 实用优先的 CSS 框架

## 项目结构

```
frontend/
├── src/
│   ├── components/       # UI 组件
│   │   ├── document/    # 文档相关组件
│   │   ├── template/    # 模板相关组件
│   │   ├── result/      # 结果展示组件
│   │   └── common/      # 通用组件
│   ├── pages/           # 应用页面
│   │   ├── upload/      # 文档上传页面
│   │   ├── processing/  # 处理状态页面
│   │   ├── results/     # 结果展示页面
│   │   └── templates/   # 模板管理页面
│   ├── services/        # API 服务客户端
│   │   ├── api.ts       # API 基础配置
│   │   ├── document.ts  # 文档相关 API
│   │   ├── template.ts  # 模板相关 API
│   │   └── agent.ts     # 智能体相关 API
│   ├── stores/          # 状态管理
│   │   ├── document.ts  # 文档状态
│   │   ├── template.ts  # 模板状态
│   │   └── agent.ts     # 智能体状态
│   ├── utils/           # 前端工具
│   │   ├── file.ts      # 文件处理工具
│   │   ├── validation.ts # 验证工具
│   │   └── constants.ts # 常量定义
│   ├── types/           # TypeScript 类型定义
│   ├── router/          # 路由配置
│   └── main.ts          # 应用入口
├── public/              # 静态资源
├── package.json
├── vite.config.ts       # Vite 配置
└── tsconfig.json       # TypeScript 配置
```

## 开发环境设置

### 前置要求
- Node.js 16+
- npm 或 yarn

### 安装依赖
```bash
# 使用 npm
npm install

# 或使用 yarn
yarn install
```

### 开发服务器
```bash
# 启动开发服务器
npm run dev

# 或使用 yarn
yarn dev
```

### 生产构建
```bash
# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

## 常用开发命令

```bash
# 开发服务器
npm run dev

# 生产构建
npm run build

# 运行测试
npm test

# 代码检查
npm run lint

# 代码格式化
npm run format
```

## 主要功能模块

### 文档上传模块
- 支持拖拽上传
- 文件格式验证 (PDF, DOCX, Excel)
- 文件大小限制检查
- 批量上传支持

### 处理状态监控
- 实时显示智能体处理进度
- 阶段执行状态跟踪
- 错误处理和重试状态

### 结果展示模块
- 结构化结果展示
- 多格式输出支持 (JSON, Markdown, HTML)
- 模板匹配结果可视化
- 知识库关联内容展示

### 模板管理模块
- 预置模板浏览
- 自定义模板上传
- 模板匹配效果预览

## API 集成

### 后端 API 端点
- 文档上传: `POST /api/documents/upload`
- 文档处理: `POST /api/documents/{id}/process`
- 处理状态: `GET /api/documents/{id}/status`
- 处理结果: `GET /api/documents/{id}/result`
- 模板列表: `GET /api/templates`
- 模板上传: `POST /api/templates/upload`

### 错误处理
- 网络错误重试机制
- 用户友好的错误提示
- 加载状态和进度指示

## 状态管理

### Pinia Store 结构
- **documentStore**: 管理文档上传和处理状态
- **templateStore**: 管理模板数据和匹配结果
- **agentStore**: 管理智能体执行状态和进度
- **uiStore**: 管理界面状态和用户偏好

## 组件开发规范

### 组件命名
- 使用 PascalCase 命名组件文件
- 组件名称与文件名保持一致
- 使用语义化的组件名称

### Props 定义
- 使用 TypeScript 接口定义 Props
- 提供默认值和类型检查
- 使用 Composition API

### 样式规范
- 使用 Tailwind CSS 类名
- 遵循 BEM 命名规范
- 响应式设计优先

## 性能优化

### 代码分割
- 路由级别代码分割
- 组件懒加载
- 第三方库按需引入

### 资源优化
- 图片压缩和懒加载
- 字体文件优化
- 静态资源缓存策略

## 测试策略

### 单元测试
- 使用 Vitest 进行组件测试
- 测试覆盖率不低于 80%
- Mock API 调用

### E2E 测试
- 使用 Cypress 进行端到端测试
- 覆盖主要用户流程
- 跨浏览器兼容性测试

## 部署配置

### Docker 配置
```dockerfile
# frontend/Dockerfile
FROM node:18-alpine as build-stage
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine as production-stage
COPY --from=build-stage /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 环境变量配置
```env
# 开发环境
VITE_API_BASE_URL=http://localhost:8000

# 生产环境
VITE_API_BASE_URL=https://api.yourdomain.com
```

## 开发最佳实践

### 代码质量
- 使用 ESLint 和 Prettier 进行代码格式化
- 提交前运行代码检查和测试
- 遵循 Vue.js 官方风格指南

### 性能监控
- 使用 Vue DevTools 进行性能分析
- 监控关键性能指标
- 优化首屏加载时间

### 用户体验
- 提供清晰的加载状态
- 优雅的错误处理
- 响应式设计适配移动端

## 快速开始

1. **安装依赖**: `npm install`
2. **启动开发服务器**: `npm run dev`
3. **访问应用**: http://localhost:3000
4. **构建生产版本**: `npm run build`

前端应用提供了直观的用户界面，支持文档上传、处理状态监控和结果展示，与后端智能体系统无缝集成。
