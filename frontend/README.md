# 多智能体文档处理系统前端

基于 Vue.js 3 构建的多智能体文档处理系统前端应用，提供文档上传、处理状态监控和结果可视化的用户界面。

## 技术栈

- **Vue 3**: 渐进式 JavaScript 框架
- **TypeScript**: 类型安全的 JavaScript 超集
- **Vite**: 快速构建工具
- **Vue Router**: 路由管理
- **Pinia**: 状态管理
- **Element Plus**: UI 组件库
- **Axios**: HTTP 客户端
- **Tailwind CSS**: 实用优先的 CSS 框架

## 功能特性

### 主要功能

1. **文档上传**
   - 支持拖拽上传
   - 文件格式验证 (PDF, DOCX, Excel)
   - 文件大小限制检查 (最大 10MB)
   - 批量上传支持

2. **处理状态监控**
   - 实时显示智能体处理进度
   - 多智能体执行状态可视化
   - 阶段进度跟踪
   - 智能体对话交互空间

3. **结果展示**
   - 结构化结果展示
   - 多格式输出支持 (JSON, Markdown, HTML)
   - 模板匹配结果可视化
   - 知识库关联内容展示

4. **模板管理**
   - 预置模板浏览
   - 自定义模板上传
   - 模板匹配效果预览

### 用户界面

- **响应式设计**: 适配桌面端和移动端
- **现代化 UI**: 基于 Element Plus 组件库
- **直观交互**: 清晰的进度指示和状态反馈
- **可访问性**: 遵循 WCAG 2.1 AA 标准

## 项目结构

```
frontend/
├── src/
│   ├── components/           # UI 组件
│   │   ├── layout/          # 布局组件
│   │   │   ├── AppHeader.vue
│   │   │   └── AppFooter.vue
│   │   └── results/         # 结果展示组件
│   │       ├── ContentTab.vue
│   │       ├── AnalysisTab.vue
│   │       ├── TemplatesTab.vue
│   │       └── KnowledgeTab.vue
│   ├── pages/               # 应用页面
│   │   ├── HomePage.vue     # 首页
│   │   ├── UploadPage.vue   # 文档上传
│   │   ├── ProcessingPage.vue # 处理状态
│   │   ├── ResultsPage.vue  # 结果展示
│   │   ├── TemplatesPage.vue # 模板管理
│   │   └── NotFoundPage.vue # 404页面
│   ├── services/            # API 服务
│   │   ├── api.ts          # API 基础配置
│   │   ├── document.ts     # 文档相关 API
│   │   ├── template.ts     # 模板相关 API
│   │   └── agent.ts        # 智能体相关 API
│   ├── stores/             # 状态管理
│   │   ├── document.ts     # 文档状态
│   │   ├── template.ts     # 模板状态
│   │   └── agent.ts        # 智能体状态
│   ├── types/              # TypeScript 类型定义
│   │   ├── document.ts
│   │   ├── template.ts
│   │   ├── agent.ts
│   │   └── knowledge.ts
│   ├── utils/              # 工具函数
│   │   ├── file.ts         # 文件处理工具
│   │   ├── validation.ts   # 验证工具
│   │   └── constants.ts    # 常量定义
│   ├── router/             # 路由配置
│   │   └── index.ts
│   └── main.ts             # 应用入口
├── public/                 # 静态资源
├── package.json
├── vite.config.ts          # Vite 配置
├── tailwind.config.js      # Tailwind CSS 配置
├── tsconfig.json          # TypeScript 配置
└── README.md
```

## 快速开始

### 前置要求

- Node.js 16+
- npm 或 yarn

### 安装依赖

```bash
cd frontend
npm install
```

### 开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 生产构建

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## API 集成

### 后端 API 端点

- **文档上传**: `POST /api/documents/upload`
- **文档处理**: `POST /api/documents/{id}/process`
- **处理状态**: `GET /api/documents/{id}/status`
- **处理结果**: `GET /api/documents/{id}/result`
- **模板列表**: `GET /api/templates`
- **模板上传**: `POST /api/templates/upload`
- **智能体状态**: `GET /api/agents/status`

### 环境变量配置

```env
# 开发环境
VITE_API_BASE_URL=http://localhost:8000

# 生产环境
VITE_API_BASE_URL=https://api.yourdomain.com
```

## 开发指南

### 代码规范

- 使用 ESLint 和 Prettier 进行代码格式化
- 遵循 Vue.js 官方风格指南
- 使用 TypeScript 进行类型检查

### 组件开发

- 使用 Composition API
- 提供完整的 TypeScript 类型定义
- 遵循组件命名规范 (PascalCase)

### 状态管理

使用 Pinia 进行状态管理，主要包含：

- **documentStore**: 管理文档上传和处理状态
- **templateStore**: 管理模板数据和匹配结果
- **agentStore**: 管理智能体执行状态和进度

## 部署

### Docker 部署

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

### 静态文件部署

构建后的 `dist` 目录可以部署到任何静态文件服务器。

## 性能优化

- 路由级别代码分割
- 组件懒加载
- 图片压缩和懒加载
- 静态资源缓存策略

## 测试

```bash
# 运行单元测试
npm test

# 运行代码检查
npm run lint

# 代码格式化
npm run format
```

## 贡献指南

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

## 许可证

MIT License