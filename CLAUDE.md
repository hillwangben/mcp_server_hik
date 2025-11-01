# CLAUDE.md

本文档为 Claude Code (claude.ai/code) 在此代码库中工作时提供指导。

## 项目概述

这是一个多智能体协同系统，用于文档内容理解和基于模板的方案生成。系统处理 PDF、DOCX 和 Excel 文档，通过解耦的可插拔算法服务生成相应的模板解决方案。

## 系统架构

### 核心组件
- **前端**: 基于 Web 的用户界面，用于文档上传、处理和结果可视化
- **后端**: API 网关和编排层，负责多智能体协调
- **算法服务**: 解耦的微服务，用于文档处理和分析

### 多智能体架构
- **文档处理智能体**: 处理文件解析和内容提取
- **内容理解智能体**: 分析文档语义和结构
- **模板匹配智能体**: 将内容映射到适当的解决方案模板
- **方案生成智能体**: 基于模板创建格式化的输出
- **观察者智能体**: 协调多智能体协同工作，监控执行状态
- **知识库管理智能体**: 管理文档解析后的知识存储和检索

### 服务通信
- 前端与后端通信：REST API
- 服务间通信：消息队列 (Redis/RabbitMQ)
- 高性能算法服务调用：gRPC

## 项目结构

```
├── frontend/                 # Vue.js 前端应用
├── backend/                  # FastAPI 后端应用
├── algorithm-services/       # 解耦的算法微服务
├── docker-compose.yml       # 多服务编排
└── README.md
```

## 快速开始

### 完整系统启动
```bash
# 使用 Docker Compose 启动所有服务
docker-compose up -d

# 访问前端应用
http://localhost:3000

# 访问后端 API 文档
http://localhost:8000/docs
```

### 开发环境设置
```bash
# 前端开发
@frontend/CLAUDE.md

# 后端开发
@backend/CLAUDE.md

# 算法服务开发
@algorithm-services/CLAUDE.md
```

## 开发环境设置

### 前置要求
- Python 3.9+
- Node.js 16+
- UV (Python 包管理器)
- Docker 和 Docker Compose

### 后端设置 (使用 UV)
```bash
cd backend

# 使用 UV 创建虚拟环境并安装依赖
uv venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate

# 安装项目依赖
uv sync

# 或者手动安装核心依赖
uv add fastapi uvicorn langgraph langchain-core sqlalchemy alembic pyyaml
uv add mcp httpx websockets  # MCP 协议支持

# 安装开发依赖
uv add --dev pytest pytest-asyncio black isort mypy
```

### 前端设置 (Vue.js)
```bash
cd frontend

# 安装依赖
npm install

# 或者使用 yarn
# yarn install

# 开发服务器
npm run dev

# 生产构建
npm run build

# 代码检查
npm run lint
```

### Vue 前端技术栈
- **Vue 3**: 渐进式 JavaScript 框架
- **TypeScript**: 类型安全的 JavaScript 超集
- **Vite**: 快速构建工具
- **Vue Router**: 路由管理
- **Pinia**: 状态管理
- **Element Plus**: UI 组件库
- **Axios**: HTTP 客户端
- **Tailwind CSS**: 实用优先的 CSS 框架

### 算法服务设置
```bash
cd algorithm-services
# 每个服务都有各自的设置说明
```

## 常用开发命令

### 后端开发
```bash
# 运行开发服务器
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# 运行测试
pytest

# 代码格式化
black . && isort .

# 类型检查
mypy .

# 热重载运行
python main.py
```

### 前端开发
```bash
# 开发服务器
npm run dev

# 生产构建
npm run build

# 运行测试
npm test

# 代码检查
npm run lint
```

### Python 开发规范要求

#### 代码风格
- **代码格式化**: 使用 Black 和 isort 进行代码格式化
- **类型注解**: 所有函数和类方法必须包含类型注解
- **文档字符串**: 使用 Google 风格的 docstring
- **命名规范**: 遵循 PEP 8 命名约定

#### 开发实践
- **异步编程**: 优先使用 async/await 进行 I/O 操作
- **错误处理**: 使用明确的异常类型和错误消息
- **测试覆盖**: 单元测试覆盖率不低于 80%
- **依赖管理**: 使用 UV 进行依赖管理，确保版本一致性

#### 代码质量工具
```bash
# 代码格式化
black . && isort .

# 类型检查
mypy .

# 代码质量检查
flake8 .

# 安全扫描
bandit -r .
```

### 前后端分离 Docker 部署

#### 前端 Docker 配置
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

#### 后端 Docker 配置
```dockerfile
# backend/Dockerfile
FROM python:3.11-slim

# 安装 UV
RUN pip install uv

WORKDIR /app

# 复制依赖文件
COPY pyproject.toml uv.lock ./

# 使用 UV 安装依赖
RUN uv sync --frozen

# 复制应用代码
COPY . .

# 暴露端口
EXPOSE 8000

# 启动命令
CMD ["uv", "run", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

#### 统一构建和部署脚本

##### 构建脚本 (build.sh)
```bash
#!/bin/bash

# 构建前端
cd frontend
npm run build
cd ..

# 构建后端
cd backend
uv sync
cd ..

# 构建 Docker 镜像
docker-compose build

echo "构建完成"
```

##### 部署脚本 (deploy.sh)
```bash
#!/bin/bash

# 停止现有服务
docker-compose down

# 拉取最新代码
git pull origin main

# 重新构建并启动
docker-compose up -d --build

# 等待服务启动
sleep 30

# 检查服务状态
docker-compose ps

echo "部署完成"
```

##### Docker Compose 配置
```yaml
# docker-compose.yml
version: '3.8'

services:
  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend
    environment:
      - VITE_API_BASE_URL=http://localhost:8000

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=sqlite:///app.db
      - REDIS_URL=redis://redis:6379
    depends_on:
      - redis

  redis:
    image: redis:alpine
    ports:
      - "6379:6379"

  # 算法服务
  pdf-processor:
    build: ./algorithm-services/pdf-processor
    ports:
      - "8001:8000"

  docx-processor:
    build: ./algorithm-services/docx-processor
    ports:
      - "8002:8000"

  excel-processor:
    build: ./algorithm-services/excel-processor
    ports:
      - "8003:8000"
```

### 完整系统 Docker 运行
```bash
# 启动所有服务
docker-compose up -d

# 停止所有服务
docker-compose down

# 查看日志
docker-compose logs -f

# 重新构建并重启
docker-compose up -d --build

# 仅启动特定服务
docker-compose up -d frontend backend

# 查看服务状态
docker-compose ps
```

### 测试
```bash
# 运行所有测试
pytest backend/tests/
npm test frontend/

# 运行特定测试文件
pytest backend/tests/test_document_processor.py

# 运行覆盖率测试
pytest --cov=app backend/tests/
```

## 关键技术栈

### 后端技术栈
- **FastAPI**: 现代 Python Web 框架
- **Pydantic**: 数据验证和设置管理
- **SQLAlchemy**: 数据库 ORM
- **SQLite**: 文档智能体上下文存储
- **Redis**: 缓存和消息队列
- **Celery**: 分布式任务队列
- **LangGraph**: 智能体构建框架
- **MCP (Model Context Protocol)**: 外部工具接入协议

### 前端技术栈
- **React/Vue**: 前端框架
- **TypeScript**: 类型安全的 JavaScript
- **Axios**: HTTP 客户端
- **Tailwind CSS**: 实用优先的 CSS 框架

### 文档处理技术
- **PyPDF2/pdfplumber**: PDF 文本提取
- **python-docx**: DOCX 文档处理
- **openpyxl/pandas**: Excel 文件处理
- **spaCy/NLTK**: 自然语言处理

## 智能体通信模式

### 同步通信
- 前端 → 后端: REST API 调用
- 后端 → 算法服务: HTTP/gRPC 请求

### 异步通信
- 智能体间通信: 消息队列 (Redis/Celery)
- 长时间运行任务: 后台工作进程
- 事件驱动处理: 发布/订阅模式

## 配置管理

- 服务配置使用环境变量
- 敏感数据使用 Docker secrets
- 按环境区分配置文件 (开发/测试/生产)

## 智能体架构与存储

### SQLite 上下文存储
- **智能体上下文**: 使用 SQLite 存储智能体的对话历史、状态和中间结果
- **会话管理**: 每个文档处理会话有独立的上下文记录
- **持久化**: 智能体状态持久化，支持断点续传
- **性能优化**: 轻量级数据库，适合智能体上下文存储需求

### LangGraph 智能体框架
- **图结构**: 使用 LangGraph 定义智能体的工作流和状态转换
- **节点编排**: 每个智能体由多个功能节点组成
- **状态管理**: 内置状态机管理智能体执行流程
- **错误处理**: 支持智能体执行失败的重试和恢复
- **reAct 工作流**: 支持推理-行动-观察的循环执行模式
- **观察者模式**: 支持智能体间的协同和状态监控

### YAML 智能体配置
- **声明式配置**: 使用 YAML 文件定义智能体属性、工具和参数
- **执行步骤**: 支持定义多阶段工作流，每个阶段有特定工具和节点
- **条件执行**: 基于前置条件控制阶段的执行顺序
- **动态加载**: 系统启动时自动扫描和加载智能体配置
- **热更新**: 支持运行时智能体配置更新
- **版本管理**: 智能体配置版本控制和回滚

### 智能体目录结构
```
agents/
├── docs/                    # 智能体文档和规范
│   ├── architecture.md      # 智能体架构说明
│   ├── development_guide.md # 开发指南
│   └── api_reference.md     # API 参考
├── framework/               # 智能体框架核心
│   ├── base_agent.py        # 基础智能体类
│   ├── graph_builder.py     # 图构建器
│   ├── state_manager.py     # 状态管理器
│   ├── registry.py          # 智能体注册和发现
│   └── loader.py            # 智能体加载器
├── agent/                   # 具体智能体实现
│   ├── document_processor/
│   │   ├── agent.yaml       # 智能体 YAML 配置
│   │   ├── graph.py         # LangGraph 图定义
│   │   └── nodes/           # 智能体功能节点
│   │       ├── file_parser.py
│   │       ├── content_extractor.py
│   │       └── format_validator.py
│   ├── content_analyzer/
│   │   ├── agent.yaml
│   │   ├── graph.py
│   │   └── nodes/
│   │       ├── semantic_analyzer.py
│   │       ├── structure_analyzer.py
│   │       └── keyword_extractor.py
│   ├── template_matcher/
│   │   ├── agent.yaml
│   │   ├── graph.py
│   │   └── nodes/
│   └── solution_generator/
│       ├── agent.yaml
│       ├── graph.py
│       └── nodes/
└── tool/                    # 智能体工具库
    ├── internal/            # 内部定义工具
    │   ├── document_tools/      # 文档处理工具
    │   │   ├── pdf_parser.py
    │   │   ├── docx_parser.py
    │   │   └── excel_parser.py
    │   ├── analysis_tools/      # 分析工具
    │   │   ├── semantic_analyzer.py
    │   │   ├── keyword_extractor.py
    │   │   └── structure_analyzer.py
    │   ├── template_tools/      # 模板工具
    │   │   ├── template_matcher.py
    │   │   ├── template_loader.py
    │   │   └── template_validator.py
    │   └── generation_tools/    # 生成工具
    │       ├── solution_generator.py
    │       ├── format_converter.py
    │       └── output_formatter.py
    ├── mcp_server/          # MCP 服务管理
    │   ├── server.py            # MCP Server 主服务
    │   ├── client.py            # MCP Client 客户端
    │   ├── registry.py          # 工具注册表
    │   └── adapters/            # 工具适配器
    │       ├── external_tools/      # 外部工具适配
    │       ├── protocol_handlers/   # 协议处理器
    │       └── security/            # 安全验证
    └── manager.py           # 工具管理器
```

### 目录功能说明

#### docs/ - 文档和规范
- **架构文档**: 智能体系统的整体架构设计
- **开发指南**: 智能体开发的最佳实践和规范
- **API 参考**: 智能体接口和工具的使用说明

#### framework/ - 框架核心
- **基础智能体类**: 提供智能体的基础功能和生命周期管理
- **图构建器**: 基于 YAML 配置自动构建 LangGraph
- **状态管理器**: 管理智能体执行状态和上下文
- **注册发现**: 动态注册和发现智能体实例
- **加载器**: 自动扫描和加载智能体配置

#### agent/ - 具体智能体实现
- **YAML 配置**: 声明式定义智能体属性和行为
- **LangGraph 图**: 定义智能体的工作流和状态转换
- **功能节点**: 实现具体的业务逻辑和处理步骤

#### tool/ - 工具库
- **内部工具**: 系统内置的专用工具
  - **文档处理工具**: PDF、DOCX、Excel 等文档解析
  - **分析工具**: 语义分析、关键词提取、结构分析
  - **模板工具**: 模板匹配、加载和验证
  - **生成工具**: 解决方案生成、格式转换和输出格式化
- **MCP 服务**: 统一的外部工具接入
  - **MCP Server**: 提供标准化的工具接入接口
  - **MCP Client**: 连接外部 MCP 服务的客户端
  - **工具注册表**: 管理所有可用工具的元数据
  - **适配器**: 处理不同协议和格式的工具
- **工具管理器**: 统一管理内部和外部工具

### 智能体执行步骤架构

#### 1. 阶段化工作流
- **阶段定义**: 将智能体工作分解为逻辑阶段（预处理、内容提取、分析、质量保证等）
- **条件执行**: 每个阶段有前置条件，确保执行顺序的正确性
- **阶段隔离**: 每个阶段独立配置超时、重试策略和工具依赖
- **状态跟踪**: 跟踪每个阶段的执行状态和结果

#### 2. reAct 工作流支持
- **推理-行动-观察循环**: 智能体通过推理确定行动，执行行动后观察结果
- **动态工具选择**: 根据推理结果动态选择合适的工具
- **迭代优化**: 基于观察结果不断优化执行策略
- **自我反思**: 智能体能够反思执行效果并调整策略

#### 3. 观察者智能体协同
- **状态监控**: 观察者智能体监控其他智能体的执行状态
- **协调调度**: 根据系统负载和智能体状态进行任务调度
- **冲突解决**: 处理智能体间的资源冲突和依赖关系
- **性能优化**: 基于观察结果优化整体系统性能

#### 4. 工具与节点映射
- **工具绑定**: 每个阶段明确指定所需的工具集合
- **节点执行**: 定义阶段内具体执行的功能节点
- **动态调度**: 根据工具可用性动态选择工具实例
- **错误处理**: 阶段内工具调用失败时的降级策略

#### 5. 执行控制
- **条件检查**: 验证阶段执行的前置条件
- **超时控制**: 每个阶段有独立的超时配置
- **重试机制**: 支持阶段级别的重试策略
- **进度监控**: 实时监控阶段执行进度

### MCP 与内部工具混合架构

#### 1. 工具接入策略
- **内部工具优先**: 优先使用系统内置的高性能专用工具
- **MCP 外部工具**: 通过 MCP 协议接入第三方工具和服务
- **统一接口**: 所有工具通过统一的接口暴露给智能体
- **透明调用**: 智能体无需区分内部工具和外部工具

#### 2. MCP Server 架构
- **统一接入点**: 提供标准化的 MCP 协议接口
- **工具发现**: 自动发现和注册可用的外部工具
- **协议转换**: 处理不同版本的 MCP 协议
- **安全验证**: 对工具调用进行权限和安全性检查

#### 3. LangGraph 集成
- **阶段节点**: 在 LangGraph 中将每个阶段作为子图节点
- **工具节点**: 在 LangGraph 中作为可执行节点
- **条件路由**: 基于阶段执行结果动态路由到下一阶段
- **动态绑定**: 运行时根据工具可用性动态绑定
- **错误处理**: 工具调用失败时的降级和重试机制
- **性能监控**: 监控工具调用的性能和资源使用

#### 4. 工具管理
- **工具注册表**: 维护所有工具的元数据和状态
- **负载均衡**: 在多实例工具间进行负载分配
- **健康检查**: 定期检查工具的健康状态
- **版本控制**: 支持工具的多版本管理

### 系统可扩展性设计

#### 1. 智能体定义扩展
- **声明式配置**: 通过 YAML 文件定义智能体，无需修改框架代码
- **自动发现**: 框架自动扫描和加载新的智能体实现
- **插件化架构**: 智能体作为插件，支持动态加载和卸载

#### 2. 智能体运行扩展
- **统一接口**: 所有智能体遵循相同的接口规范
- **状态管理**: 支持智能体状态的持久化和恢复
- **并发执行**: 支持多个智能体并行运行

#### 3. 智能体生成扩展
- **模板化输出**: 支持自定义输出模板和格式
- **多格式支持**: 生成不同格式的解决方案文档
- **质量保证**: 内置输出验证和质量检查

#### 4. 知识库存储与管理
- **文档知识存储**: 将解析后的文档内容存储到知识库
- **向量化检索**: 使用向量数据库支持语义搜索
- **知识图谱**: 构建文档间的关联关系
- **版本控制**: 支持知识库内容的版本管理
- **权限管理**: 控制知识库的访问权限

#### 5. 模板管理扩展
- **预置模板库**: 提供系统预置的解决方案模板
- **自定义模板**: 支持用户上传和自定义模板
- **模板匹配**: 基于内容特征自动匹配最佳模板
- **模板验证**: 验证模板的完整性和可用性
- **模板版本**: 支持模板的版本控制和管理

#### 6. 工具调用扩展
- **工具注册**: 工具自动注册到智能体框架
- **依赖注入**: 智能体自动获取所需的工具实例
- **版本管理**: 支持工具的多版本共存
- **MCP 集成**: 通过 MCP 协议接入外部工具生态系统

#### 7. 框架扩展
- **模块化设计**: 框架组件可独立扩展和替换
- **配置驱动**: 通过配置文件调整系统行为
- **监控集成**: 内置智能体执行监控和性能分析

## 开发指南

### 添加新文档类型
1. 在相应的算法服务中添加解析器
2. 更新文档处理器中的内容类型检测
3. 添加相应的模板映射
4. 更新前端文件上传验证

### 创建新算法服务
1. 定义服务接口 (REST/gRPC)
2. 实现服务逻辑
3. 添加到 docker-compose.yml
4. 在后端服务发现中注册服务

### 扩展智能体能力
1. 定义智能体接口和职责
2. 实现智能体逻辑
3. 在后端中添加智能体协调
4. 更新 API 端点以支持新功能

### 创建新智能体
1. **定义智能体需求**: 明确智能体的职责和功能范围
2. **设计执行步骤**: 将工作流分解为逻辑阶段，定义阶段间依赖关系
3. **设计 reAct 工作流**: 确定推理-行动-观察的循环逻辑
4. **创建智能体目录**: 在 `agents/agent/` 下创建新目录
5. **编写 YAML 配置**: 在 `agent.yaml` 中定义阶段化工作流、工具依赖和参数
6. **实现 LangGraph**: 在 `graph.py` 中定义智能体工作流和状态转换，集成阶段执行
7. **开发功能节点**: 在 `nodes/` 目录中实现具体的业务逻辑
8. **添加工具支持**: 在 `tool/` 目录中创建或使用现有工具
9. **注册智能体**: 智能体框架会自动发现和注册新智能体
10. **测试智能体**: 编写单元测试和集成测试，验证阶段执行逻辑
11. **编写文档**: 在 `docs/` 中添加智能体使用说明，包括阶段说明

### 配置知识库存储
1. **定义知识模型**: 在 `storage/knowledge_base/models.py` 中定义知识实体
2. **实现向量存储**: 在 `storage/knowledge_base/vector_store/` 中配置向量数据库
3. **创建数据访问层**: 在 `storage/knowledge_base/repositories/` 中实现 CRUD 操作
4. **配置知识检索**: 实现基于语义的相似性搜索功能
5. **测试知识库**: 编写知识库的存储和检索测试

### 管理模板系统
1. **定义模板模型**: 在 `storage/templates/models.py` 中定义模板结构
2. **实现模板存储**: 在 `storage/templates/repositories/` 中实现模板管理
3. **配置模板匹配**: 实现基于内容特征的模板匹配算法
4. **支持模板上传**: 实现用户自定义模板的上传和验证
5. **测试模板系统**: 编写模板匹配和管理的测试用例

### 添加新工具
#### 内部工具
1. **创建工具类**: 在 `tool/internal/` 相应目录中创建工具类
2. **实现工具接口**: 遵循统一的工具接口规范
3. **注册工具**: 在工具管理器中注册新工具
4. **测试工具**: 编写工具的功能测试

#### MCP 外部工具
1. **配置 MCP 服务**: 在 `tool/mcp_server/` 中添加工具配置
2. **实现适配器**: 在 `adapters/` 中创建工具适配器
3. **注册到注册表**: 在工具注册表中添加外部工具
4. **测试连接**: 验证与外部工具的连接和功能

#### workflow 字段
- **stage**: 阶段标识符，用于内部状态跟踪
- **name**: 阶段显示名称，用于日志和监控
- **description**: 阶段功能描述
- **tools**: 阶段所需的工具列表，支持内部工具和 MCP 外部工具
- **nodes**: 阶段内执行的功能节点列表
- **conditions**: 阶段执行的前置条件列表

#### parameters 字段
- **stages**: 阶段级别的配置，包括超时和重试策略
- **tool_preferences**: 工具使用优先级配置

#### output 字段
- **formats**: 支持的输出格式
- **include**: 输出中包含的数据字段

### 智能体 YAML 配置示例（支持 reAct 工作流、知识库和模板管理）
```yaml
name: "document_processor"
description: "文档处理智能体，负责解析和提取文档内容"
version: "1.0.0"

# 智能体执行步骤定义
workflow:
  - stage: "preprocessing"
    name: "文件预处理"
    description: "验证文件格式和大小，准备解析环境"
    tools:
      - "format_validator"
      - "file_size_checker"
    nodes:
      - "validate_file_format"
      - "check_file_size"
      - "prepare_parsing_env"
    conditions:
      - "file_exists"
      - "format_supported"

  - stage: "content_extraction"
    name: "内容提取"
    description: "从文档中提取文本、表格和图像内容"
    tools:
      - "file_parser"
      - "content_extractor"
      - "mcp://external/ocr_service"
    nodes:
      - "extract_text_content"
      - "parse_tables"
      - "extract_images"
      - "ocr_processing"
    conditions:
      - "preprocessing_complete"

  - stage: "knowledge_storage"
    name: "知识存储"
    description: "将提取的内容存储到知识库"
    tools:
      - "knowledge_storage"
      - "vector_indexer"
    nodes:
      - "store_extracted_content"
      - "create_vector_embeddings"
      - "build_knowledge_graph"
    conditions:
      - "content_extraction_complete"

  - stage: "content_analysis"
    name: "内容分析"
    description: "分析文档结构、语义和关键词"
    tools:
      - "structure_analyzer"
      - "semantic_analyzer"
      - "keyword_extractor"
      - "mcp://external/pdf_analyzer"
    nodes:
      - "analyze_document_structure"
      - "extract_semantic_meaning"
      - "identify_key_phrases"
      - "generate_content_summary"
    conditions:
      - "knowledge_storage_complete"

  - stage: "template_matching"
    name: "模板匹配"
    description: "基于内容特征匹配最佳解决方案模板"
    tools:
      - "template_matcher"
      - "knowledge_retriever"
    nodes:
      - "retrieve_relevant_templates"
      - "match_content_to_templates"
      - "select_best_template"
    conditions:
      - "content_analysis_complete"

  - stage: "quality_assurance"
    name: "质量保证"
    description: "验证提取内容的完整性和准确性"
    tools:
      - "quality_validator"
      - "consistency_checker"
    nodes:
      - "validate_content_completeness"
      - "check_data_consistency"
      - "generate_quality_report"
    conditions:
      - "template_matching_complete"

# 工具配置
tools:
  - "file_parser"                    # 内部工具
  - "content_extractor"             # 内部工具
  - "format_validator"              # 内部工具
  - "structure_analyzer"            # 内部工具
  - "semantic_analyzer"             # 内部工具
  - "keyword_extractor"             # 内部工具
  - "quality_validator"             # 内部工具
  - "consistency_checker"           # 内部工具
  - "knowledge_storage"             # 知识库存储工具
  - "vector_indexer"                # 向量索引工具
  - "knowledge_retriever"           # 知识检索工具
  - "template_matcher"              # 模板匹配工具
  - "mcp://external/pdf_analyzer"   # MCP 外部工具
  - "mcp://external/ocr_service"    # MCP 外部工具

# 参数配置
parameters:
  max_file_size: "10MB"
  supported_formats:
    - "pdf"
    - "docx"
    - "xlsx"
  timeout: 300

  # 知识库配置
  knowledge_base:
    vector_dimension: 768
    similarity_threshold: 0.8
    max_retrieval_results: 10

  # 模板配置
  templates:
    max_custom_templates: 100
    template_matching_threshold: 0.7
    supported_template_formats:
      - "json"
      - "yaml"
      - "xml"

  # 阶段配置
  stages:
    preprocessing:
      timeout: 30
      retry_attempts: 2
    content_extraction:
      timeout: 120
      retry_attempts: 3
    knowledge_storage:
      timeout: 60
      retry_attempts: 2
    content_analysis:
      timeout: 60
      retry_attempts: 2
    template_matching:
      timeout: 45
      retry_attempts: 2
    quality_assurance:
      timeout: 30
      retry_attempts: 1

  # reAct 工作流配置
  react_workflow:
    max_iterations: 5
    reasoning_timeout: 30
    action_timeout: 60

  # 工具使用优先级
  tool_preferences:
    pdf_analysis: ["internal", "mcp"]
    ocr_processing: ["mcp", "internal"]
    knowledge_retrieval: ["internal"]
    template_matching: ["internal"]

# 输出配置
output:
  formats:
    - "json"
    - "markdown"
    - "html"
  include:
    - "extracted_text"
    - "tables"
    - "images"
    - "structure_analysis"
    - "semantic_summary"
    - "knowledge_base_references"
    - "matched_template"
    - "template_confidence"
    - "quality_report"
    - "react_iteration_summary"
```

### 数据库迁移
```bash
# 创建新迁移
alembic revision --autogenerate -m "添加智能体上下文表"

# 应用迁移
alembic upgrade head

# 回滚迁移
alembic downgrade -1
```

## 开发与部署总结

### 开发环境核心要点

#### 后端开发
- **使用 UV 虚拟环境**: 提供快速、可靠的 Python 包管理
- **遵循 Python 开发规范**: 类型注解、代码格式化、测试覆盖
- **异步编程优先**: 提高 I/O 密集型操作的性能
- **SQLite 上下文存储**: 轻量级智能体状态管理

#### 前端开发
- **Vue.js 技术栈**: 现代化前端框架，提供良好开发体验
- **TypeScript 支持**: 类型安全的前端开发
- **组件化架构**: 可复用的 UI 组件设计
- **响应式设计**: 适配不同设备和屏幕尺寸

#### 智能体架构
- **LangGraph 框架**: 强大的智能体工作流管理
- **YAML 配置驱动**: 声明式智能体定义
- **阶段化执行**: 支持复杂工作流的分解和编排
- **reAct 工作流**: 推理-行动-观察的循环执行模式
- **观察者智能体**: 多智能体协同和状态监控
- **MCP 工具集成**: 统一的内外部工具接入
- **知识库存储**: 文档解析后的知识持久化
- **模板管理**: 支持预置和自定义模板的匹配

### 部署架构

#### 容器化部署
- **前后端分离**: 独立的 Docker 容器，提高部署灵活性
- **微服务架构**: 算法服务独立部署，支持水平扩展
- **统一编排**: 使用 Docker Compose 管理多服务依赖
- **环境隔离**: 开发、测试、生产环境独立配置

#### 构建和部署自动化
- **统一构建脚本**: 简化多服务构建流程
- **一键部署**: 自动化部署流程，减少人工操作
- **健康检查**: 自动验证服务可用性
- **滚动更新**: 支持无停机部署

### 扩展性设计

#### 智能体扩展
- **插件化架构**: 新智能体通过 YAML 配置即可添加
- **自动发现**: 框架自动扫描和加载智能体实现
- **工具注册**: 统一的工具管理机制

#### 服务扩展
- **解耦架构**: 前端、后端、算法服务独立扩展
- **API 网关**: 统一的 API 入口，便于服务治理
- **消息队列**: 异步通信支持高并发场景

### 监控和维护

#### 开发监控
- **代码质量检查**: 集成多种代码质量工具
- **测试覆盖**: 确保代码质量和功能正确性
- **性能分析**: 识别和优化性能瓶颈

#### 生产监控
- **日志聚合**: 集中收集和分析服务日志
- **健康检查**: 实时监控服务状态
- **性能指标**: 收集关键性能指标用于优化

## 快速开始

1. **环境准备**: 安装 Docker、Node.js、Python 和 UV
2. **开发设置**: 按照开发环境设置章节配置前后端
3. **本地运行**: 使用 Docker Compose 启动完整系统
4. **功能验证**: 上传文档测试智能体处理流程
5. **部署上线**: 使用统一部署脚本部署到生产环境

这个多智能体协同系统提供了完整的文档处理解决方案，支持灵活的扩展和高效的部署，能够满足复杂的业务需求。