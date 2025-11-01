# CLAUDE.md

本文档为 Claude Code (claude.ai/code) 在 backend 目录中工作时提供指导。

## 后端项目概述

这是多智能体协同系统的后端应用，基于 FastAPI 构建，负责多智能体协调、文档处理和 API 网关功能。

## 技术栈

- **FastAPI**: 现代 Python Web 框架
- **Pydantic**: 数据验证和设置管理
- **SQLAlchemy**: 数据库 ORM
- **SQLite**: 文档智能体上下文存储
- **Redis**: 缓存和消息队列
- **Celery**: 分布式任务队列
- **LangGraph**: 智能体构建框架
- **MCP (Model Context Protocol)**: 外部工具接入协议
- **UV**: Python 包管理器

## 项目结构

```
backend/
├── app/
│   ├── api/             # API 路由和端点
│   │   ├── routes/      # 路由定义
│   │   │   ├── documents.py    # 文档相关路由
│   │   │   ├── templates.py    # 模板相关路由
│   │   │   ├── agents.py       # 智能体相关路由
│   │   │   └── knowledge.py    # 知识库相关路由
│   │   └── dependencies.py     # 依赖注入
│   ├── core/            # 核心配置和中间件
│   │   ├── config.py    # 应用配置
│   │   ├── database.py  # 数据库配置
│   │   ├── middleware.py # 中间件
│   │   └── security.py  # 安全配置
│   ├── agents/          # 多智能体实现
│   │   ├── docs/              # 智能体文档和规范
│   │   │   ├── architecture.md    # 智能体架构说明
│   │   │   ├── development_guide.md # 开发指南
│   │   │   └── api_reference.md   # API 参考
│   │   ├── framework/         # 智能体框架核心
│   │   │   ├── base_agent.py      # 基础智能体类
│   │   │   ├── graph_builder.py   # 图构建器
│   │   │   ├── state_manager.py   # 状态管理器
│   │   │   ├── registry.py        # 智能体注册和发现
│   │   │   ├── loader.py          # 智能体加载器
│   │   │   ├── react_workflow.py  # reAct 工作流引擎
│   │   │   └── observer.py        # 观察者模式实现
│   │   ├── agent/             # 具体智能体实现
│   │   │   ├── document_processor/
│   │   │   │   ├── agent.yaml     # 智能体 YAML 配置
│   │   │   │   ├── graph.py       # LangGraph 图定义
│   │   │   │   └── nodes/         # 智能体功能节点
│   │   │   ├── content_analyzer/
│   │   │   │   ├── agent.yaml
│   │   │   │   ├── graph.py
│   │   │   │   └── nodes/
│   │   │   ├── template_matcher/
│   │   │   │   ├── agent.yaml
│   │   │   │   ├── graph.py
│   │   │   │   └── nodes/
│   │   │   ├── solution_generator/
│   │   │   │   ├── agent.yaml
│   │   │   │   ├── graph.py
│   │   │   │   └── nodes/
│   │   │   ├── observer_agent/    # 观察者智能体
│   │   │   │   ├── agent.yaml
│   │   │   │   ├── graph.py
│   │   │   │   └── nodes/
│   │   │   └── knowledge_manager/ # 知识库管理智能体
│   │   │       ├── agent.yaml
│   │   │       ├── graph.py
│   │   │       └── nodes/
│   │   └── tool/              # 智能体工具库
│   │       ├── internal/          # 内部定义工具
│   │       │   ├── document_tools/    # 文档处理工具
│   │       │   ├── analysis_tools/    # 分析工具
│   │       │   ├── template_tools/    # 模板工具
│   │       │   ├── generation_tools/  # 生成工具
│   │       │   └── knowledge_tools/   # 知识库工具
│   │       ├── mcp_server/        # MCP 服务管理
│   │       │   ├── server.py          # MCP Server 主服务
│   │       │   ├── client.py          # MCP Client 客户端
│   │       │   ├── registry.py        # 工具注册表
│   │       │   └── adapters/          # 工具适配器
│   │       └── manager.py         # 工具管理器
│   ├── storage/          # 数据存储层
│   │   ├── sqlite/       # SQLite 数据库
│   │   │   ├── models.py     # 数据库模型
│   │   │   ├── repositories/ # 数据访问层
│   │   │   └── migrations/   # 数据库迁移
│   │   ├── knowledge_base/   # 知识库存储
│   │   │   ├── models.py     # 知识库模型
│   │   │   ├── repositories/ # 知识库数据访问
│   │   │   ├── vector_store/ # 向量存储
│   │   │   └── migrations/   # 知识库迁移
│   │   ├── templates/        # 模板存储
│   │   │   ├── models.py     # 模板模型
│   │   │   ├── repositories/ # 模板数据访问
│   │   │   └── migrations/   # 模板迁移
│   │   └── context_manager.py # 智能体上下文管理
│   ├── models/          # Pydantic 数据模型
│   │   ├── document.py  # 文档数据模型
│   │   ├── template.py  # 模板数据模型
│   │   ├── agent.py     # 智能体数据模型
│   │   └── knowledge.py # 知识库数据模型
│   ├── services/        # 业务逻辑服务
│   │   ├── document_service.py    # 文档处理服务
│   │   ├── template_service.py    # 模板管理服务
│   │   ├── agent_service.py       # 智能体协调服务
│   │   ├── knowledge_service.py   # 知识库服务
│   │   └── algorithm_client.py    # 算法服务客户端
│   └── utils/           # 后端工具
│       ├── file_utils.py    # 文件处理工具
│       ├── validation.py    # 验证工具
│       ├── logging.py       # 日志配置
│       └── exceptions.py    # 异常处理
├── requirements.txt
├── pyproject.toml
├── main.py              # 应用入口
└── alembic.ini          # 数据库迁移配置
```

## 开发环境设置

### 前置要求
- Python 3.9+
- UV (Python 包管理器)

### 使用 UV 设置虚拟环境
```bash
# 创建虚拟环境
uv venv

# 激活虚拟环境
source .venv/bin/activate  # Windows: .venv\Scripts\activate

# 安装项目依赖
uv sync

# 或手动安装核心依赖
uv add fastapi uvicorn langgraph langchain-core sqlalchemy alembic pyyaml
uv add mcp httpx websockets  # MCP 协议支持

# 安装开发依赖
uv add --dev pytest pytest-asyncio black isort mypy
```

### 数据库初始化
```bash
# 创建数据库迁移
alembic revision --autogenerate -m "初始化数据库"

# 应用迁移
alembic upgrade head
```

## 常用开发命令

```bash
# 运行开发服务器
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# 运行测试
pytest

# 代码格式化
black . && isort .

# 类型检查
mypy .

# 代码质量检查
flake8 .

# 安全扫描
bandit -r .
```

## Python 开发规范要求

### 代码风格
- **代码格式化**: 使用 Black 和 isort 进行代码格式化
- **类型注解**: 所有函数和类方法必须包含类型注解
- **文档字符串**: 使用 Google 风格的 docstring
- **命名规范**: 遵循 PEP 8 命名约定

### 开发实践
- **异步编程**: 优先使用 async/await 进行 I/O 操作
- **错误处理**: 使用明确的异常类型和错误消息
- **测试覆盖**: 单元测试覆盖率不低于 80%
- **依赖管理**: 使用 UV 进行依赖管理，确保版本一致性

## 核心功能模块

### API 路由层
- **文档管理**: 处理文档上传、处理和查询
- **模板管理**: 管理预置和自定义模板
- **智能体协调**: 控制多智能体执行流程
- **知识库操作**: 管理文档解析后的知识存储

### 智能体框架
- **基础智能体类**: 提供智能体的基础功能和生命周期管理
- **图构建器**: 基于 YAML 配置自动构建 LangGraph
- **状态管理器**: 管理智能体执行状态和上下文
- **注册发现**: 动态注册和发现智能体实例
- **加载器**: 自动扫描和加载智能体配置

### 存储层
- **SQLite 存储**: 智能体上下文和会话数据
- **知识库存储**: 文档解析内容的向量化存储
- **模板存储**: 解决方案模板的管理和匹配
- **上下文管理**: 智能体执行状态的持久化

### 工具系统
- **内部工具**: 系统内置的专用工具
- **MCP 服务**: 统一的外部工具接入
- **工具管理器**: 统一管理内部和外部工具

## 智能体架构

### 智能体类型
- **文档处理智能体**: 处理文件解析和内容提取
- **内容理解智能体**: 分析文档语义和结构
- **模板匹配智能体**: 将内容映射到适当的解决方案模板
- **方案生成智能体**: 基于模板创建格式化的输出
- **观察者智能体**: 协调多智能体协同工作，监控执行状态
- **知识库管理智能体**: 管理文档解析后的知识存储和检索

### 智能体配置 (YAML)
- **声明式配置**: 使用 YAML 文件定义智能体属性、工具和参数
- **执行步骤**: 支持定义多阶段工作流，每个阶段有特定工具和节点
- **条件执行**: 基于前置条件控制阶段的执行顺序
- **动态加载**: 系统启动时自动扫描和加载智能体配置

### reAct 工作流
- **推理-行动-观察循环**: 智能体通过推理确定行动，执行行动后观察结果
- **动态工具选择**: 根据推理结果动态选择合适的工具
- **迭代优化**: 基于观察结果不断优化执行策略
- **自我反思**: 智能体能够反思执行效果并调整策略

## 智能体执行步骤架构

### 阶段化工作流
- **阶段定义**: 将智能体工作分解为逻辑阶段（预处理、内容提取、分析、质量保证等）
- **条件执行**: 每个阶段有前置条件，确保执行顺序的正确性
- **阶段隔离**: 每个阶段独立配置超时、重试策略和工具依赖
- **状态跟踪**: 跟踪每个阶段的执行状态和结果

### reAct 工作流支持
- **推理-行动-观察循环**: 智能体通过推理确定行动，执行行动后观察结果
- **动态工具选择**: 根据推理结果动态选择合适的工具
- **迭代优化**: 基于观察结果不断优化执行策略
- **自我反思**: 智能体能够反思执行效果并调整策略

### 观察者智能体协同
- **状态监控**: 观察者智能体监控其他智能体的执行状态
- **协调调度**: 根据系统负载和智能体状态进行任务调度
- **冲突解决**: 处理智能体间的资源冲突和依赖关系
- **性能优化**: 基于观察结果优化整体系统性能

### 工具与节点映射
- **工具绑定**: 每个阶段明确指定所需的工具集合
- **节点执行**: 定义阶段内具体执行的功能节点
- **动态调度**: 根据工具可用性动态选择工具实例
- **错误处理**: 阶段内工具调用失败时的降级策略

### 执行控制
- **条件检查**: 验证阶段执行的前置条件
- **超时控制**: 每个阶段有独立的超时配置
- **重试机制**: 支持阶段级别的重试策略
- **进度监控**: 实时监控阶段执行进度

## MCP 与内部工具混合架构

### 工具接入策略
- **内部工具优先**: 优先使用系统内置的高性能专用工具
- **MCP 外部工具**: 通过 MCP 协议接入第三方工具和服务
- **统一接口**: 所有工具通过统一的接口暴露给智能体
- **透明调用**: 智能体无需区分内部工具和外部工具

### MCP Server 架构
- **统一接入点**: 提供标准化的 MCP 协议接口
- **工具发现**: 自动发现和注册可用的外部工具
- **协议转换**: 处理不同版本的 MCP 协议
- **安全验证**: 对工具调用进行权限和安全性检查

### LangGraph 集成
- **阶段节点**: 在 LangGraph 中将每个阶段作为子图节点
- **工具节点**: 在 LangGraph 中作为可执行节点
- **条件路由**: 基于阶段执行结果动态路由到下一阶段
- **动态绑定**: 运行时根据工具可用性动态绑定
- **错误处理**: 工具调用失败时的降级和重试机制
- **性能监控**: 监控工具调用的性能和资源使用

### 工具管理
- **工具注册表**: 维护所有工具的元数据和状态
- **负载均衡**: 在多实例工具间进行负载分配
- **健康检查**: 定期检查工具的健康状态
- **版本控制**: 支持工具的多版本管理

## 系统可扩展性设计

### 智能体定义扩展
- **声明式配置**: 通过 YAML 文件定义智能体，无需修改框架代码
- **自动发现**: 框架自动扫描和加载新的智能体实现
- **插件化架构**: 智能体作为插件，支持动态加载和卸载

### 智能体运行扩展
- **统一接口**: 所有智能体遵循相同的接口规范
- **状态管理**: 支持智能体状态的持久化和恢复
- **并发执行**: 支持多个智能体并行运行

### 智能体生成扩展
- **模板化输出**: 支持自定义输出模板和格式
- **多格式支持**: 生成不同格式的解决方案文档
- **质量保证**: 内置输出验证和质量检查

### 知识库存储与管理
- **文档知识存储**: 将解析后的文档内容存储到知识库
- **向量化检索**: 使用向量数据库支持语义搜索
- **知识图谱**: 构建文档间的关联关系
- **版本控制**: 支持知识库内容的版本管理
- **权限管理**: 控制知识库的访问权限

### 模板管理扩展
- **预置模板库**: 提供系统预置的解决方案模板
- **自定义模板**: 支持用户上传和自定义模板
- **模板匹配**: 基于内容特征自动匹配最佳模板
- **模板验证**: 验证模板的完整性和可用性
- **模板版本**: 支持模板的版本控制和管理

### 工具调用扩展
- **工具注册**: 工具自动注册到智能体框架
- **依赖注入**: 智能体自动获取所需的工具实例
- **版本管理**: 支持工具的多版本共存
- **MCP 集成**: 通过 MCP 协议接入外部工具生态系统

### 框架扩展
- **模块化设计**: 框架组件可独立扩展和替换
- **配置驱动**: 通过配置文件调整系统行为
- **监控集成**: 内置智能体执行监控和性能分析

## 智能体 YAML 配置示例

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

## 数据库设计

### SQLite 上下文存储
- **智能体上下文**: 使用 SQLite 存储智能体的对话历史、状态和中间结果
- **会话管理**: 每个文档处理会话有独立的上下文记录
- **持久化**: 智能体状态持久化，支持断点续传
- **性能优化**: 轻量级数据库，适合智能体上下文存储需求

### 知识库存储
- **向量化存储**: 使用向量数据库存储文档内容的嵌入表示
- **语义检索**: 支持基于内容的语义相似性搜索
- **知识图谱**: 构建文档间的关联关系
- **版本控制**: 支持知识库内容的版本管理

## MCP 工具集成

### MCP Server 架构
- **统一接入点**: 提供标准化的 MCP 协议接口
- **工具发现**: 自动发现和注册可用的外部工具
- **协议转换**: 处理不同版本的 MCP 协议
- **安全验证**: 对工具调用进行权限和安全性检查

### 工具接入策略
- **内部工具优先**: 优先使用系统内置的高性能专用工具
- **MCP 外部工具**: 通过 MCP 协议接入第三方工具和服务
- **统一接口**: 所有工具通过统一的接口暴露给智能体
- **透明调用**: 智能体无需区分内部工具和外部工具

## 错误处理和日志

### 异常处理
- **自定义异常**: 定义业务相关的异常类型
- **全局异常处理器**: 统一处理 API 异常
- **错误码规范**: 定义标准的错误码和消息

### 日志配置
- **结构化日志**: 使用 JSON 格式的结构化日志
- **日志级别**: 区分不同严重程度的日志
- **日志聚合**: 支持集中式日志收集和分析

## 测试策略

### 单元测试
- **模型测试**: 测试数据模型和验证逻辑
- **服务测试**: 测试业务逻辑服务
- **智能体测试**: 测试智能体功能和状态转换

### 集成测试
- **API 测试**: 测试完整的 API 端点
- **数据库测试**: 测试数据库操作和迁移
- **智能体集成测试**: 测试多智能体协同工作

### 性能测试
- **负载测试**: 测试系统在高并发下的表现
- **压力测试**: 测试系统极限性能
- **智能体性能测试**: 测试智能体执行效率

## 部署配置

### Docker 配置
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

### 环境变量配置
```env
# 数据库配置
DATABASE_URL=sqlite:///app.db

# Redis 配置
REDIS_URL=redis://localhost:6379

# MCP 工具配置
MCP_SERVER_HOST=localhost
MCP_SERVER_PORT=8001

# 算法服务配置
ALGORITHM_SERVICE_BASE_URL=http://localhost:8002
```

## 开发最佳实践

### 智能体开发
- **模块化设计**: 将智能体功能分解为独立的节点
- **状态管理**: 合理设计智能体状态结构
- **错误恢复**: 实现智能体执行失败的重试机制
- **性能监控**: 监控智能体执行时间和资源使用

### API 开发
- **OpenAPI 文档**: 自动生成 API 文档
- **输入验证**: 使用 Pydantic 进行严格的数据验证
- **异步处理**: 对 I/O 密集型操作使用异步处理
- **缓存策略**: 合理使用缓存提高性能

### 数据库开发
- **迁移管理**: 使用 Alembic 进行数据库迁移
- **连接池**: 配置数据库连接池
- **索引优化**: 为查询频繁的字段添加索引
- **事务管理**: 合理使用数据库事务

## 快速开始

1. **环境设置**: 使用 UV 创建虚拟环境并安装依赖
2. **数据库初始化**: 运行数据库迁移
3. **启动服务**: 运行 FastAPI 开发服务器
4. **测试 API**: 访问 http://localhost:8000/docs 查看 API 文档
5. **智能体测试**: 上传文档测试智能体处理流程

后端系统提供了完整的多智能体协调功能，支持文档处理、模板匹配和知识库管理，通过 MCP 协议实现灵活的工具扩展。