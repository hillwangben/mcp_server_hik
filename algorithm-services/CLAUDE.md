# CLAUDE.md

本文档为 Claude Code (claude.ai/code) 在 algorithm-services 目录中工作时提供指导。

## 算法服务项目概述

这是多智能体协同系统的解耦算法微服务集合，提供专业的文档处理和分析能力。每个服务独立部署，通过标准化的 API 接口与后端系统通信。

## 服务架构

### 服务列表
- **pdf-processor**: PDF 文档解析和内容提取服务
- **docx-processor**: DOCX 文档解析和内容提取服务
- **excel-processor**: Excel 文件解析和数据处理服务
- **nlp-analyzer**: 自然语言处理和分析服务
- **template-engine**: 模板生成和格式化服务

### 通信协议
- **服务间通信**: gRPC 或 REST API
- **消息格式**: Protocol Buffers 或 JSON
- **服务发现**: Consul 或 etcd
- **负载均衡**: 客户端负载均衡

## 通用项目结构

每个算法服务遵循相同的项目结构：

```
service-name/
├── src/
│   ├── api/             # API 接口定义
│   │   ├── routes.py    # REST API 路由
│   │   └── handlers.py  # 请求处理器
│   ├── core/            # 核心配置
│   │   ├── config.py    # 服务配置
│   │   ├── logging.py   # 日志配置
│   │   └── exceptions.py # 异常处理
│   ├── services/        # 业务逻辑
│   │   ├── processor.py # 核心处理逻辑
│   │   ├── validator.py # 输入验证
│   │   └── formatter.py # 输出格式化
│   ├── models/          # 数据模型
│   │   ├── request.py   # 请求模型
│   │   ├── response.py  # 响应模型
│   │   └── data.py      # 数据模型
│   ├── utils/           # 工具函数
│   │   ├── file_utils.py # 文件处理
│   │   ├── validation.py # 验证工具
│   │   └── constants.py # 常量定义
│   └── main.py          # 服务入口
├── proto/               # gRPC 协议定义
│   └── service.proto    # Protocol Buffers 定义
├── tests/               # 测试文件
│   ├── unit/           # 单元测试
│   ├── integration/    # 集成测试
│   └── fixtures/       # 测试数据
├── requirements.txt
├── Dockerfile
└── README.md
```

## 开发环境设置

### 前置要求
- Python 3.9+
- UV (Python 包管理器)
- Docker (可选，用于容器化部署)

### 通用设置步骤
```bash
# 进入服务目录
cd service-name

# 使用 UV 创建虚拟环境
uv venv
source .venv/bin/activate

# 安装依赖
uv sync

# 或手动安装核心依赖
uv add fastapi uvicorn pydantic

# 安装开发依赖
uv add --dev pytest pytest-asyncio black isort mypy
```

## 服务特定配置

### PDF Processor 服务

#### 技术栈
- **PyPDF2/pdfplumber**: PDF 文本提取
- **pdf2image**: PDF 页面转图像
- **pytesseract**: OCR 文字识别
- **opencv-python**: 图像处理

#### 核心功能
- 文本内容提取
- 表格数据识别
- 图像内容提取
- 文档结构分析
- 元数据提取

#### API 端点
```
POST /api/pdf/extract-text     # 提取文本内容
POST /api/pdf/extract-tables   # 提取表格数据
POST /api/pdf/extract-images   # 提取图像内容
POST /api/pdf/analyze-structure # 分析文档结构
```

### DOCX Processor 服务

#### 技术栈
- **python-docx**: DOCX 文档处理
- **lxml**: XML 解析
- **beautifulsoup4**: HTML 解析

#### 核心功能
- 段落文本提取
- 表格数据提取
- 样式信息保留
- 文档结构解析
- 超链接提取

#### API 端点
```
POST /api/docx/extract-text     # 提取文本内容
POST /api/docx/extract-tables   # 提取表格数据
POST /api/docx/extract-styles   # 提取样式信息
POST /api/docx/analyze-structure # 分析文档结构
```

### Excel Processor 服务

#### 技术栈
- **pandas**: 数据处理和分析
- **openpyxl**: Excel 文件读写
- **xlrd**: 旧版 Excel 文件支持

#### 核心功能
- 工作表数据提取
- 公式计算
- 数据验证
- 图表信息提取
- 数据统计分析

#### API 端点
```
POST /api/excel/extract-data    # 提取工作表数据
POST /api/excel/analyze-formulas # 分析公式
POST /api/excel/validate-data   # 数据验证
POST /api/excel/statistics      # 统计分析
```

### NLP Analyzer 服务

#### 技术栈
- **spaCy**: 工业级 NLP 库
- **nltk**: 自然语言工具包
- **transformers**: 预训练模型
- **sentence-transformers**: 句子嵌入

#### 核心功能
- 命名实体识别
- 关键词提取
- 情感分析
- 文本分类
- 语义相似度计算
- 文本摘要生成

#### API 端点
```
POST /api/nlp/entities          # 命名实体识别
POST /api/nlp/keywords          # 关键词提取
POST /api/nlp/sentiment         # 情感分析
POST /api/nlp/classification    # 文本分类
POST /api/nlp/similarity        # 语义相似度
POST /api/nlp/summary           # 文本摘要
```

### Template Engine 服务

#### 技术栈
- **Jinja2**: 模板引擎
- **pydantic**: 数据验证
- **jsonpath-ng**: JSON 路径查询

#### 核心功能
- 模板渲染
- 数据绑定
- 条件逻辑处理
- 循环结构支持
- 输出格式转换

#### API 端点
```
POST /api/template/render       # 模板渲染
POST /api/template/validate     # 模板验证
POST /api/template/transform    # 格式转换
```

## 通用开发命令

```bash
# 运行开发服务器
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# 运行测试
pytest

# 代码格式化
black . && isort .

# 类型检查
mypy .

# 构建 Docker 镜像
docker build -t service-name .
```

## 服务间通信

### REST API 标准

#### 请求格式
```json
{
  "data": "...",
  "options": {
    "format": "json",
    "language": "zh",
    "timeout": 30
  }
}
```

#### 响应格式
```json
{
  "success": true,
  "data": {
    "content": "...",
    "metadata": {...}
  },
  "error": null,
  "processing_time": 1.23
}
```

### gRPC 协议定义

#### 通用服务定义
```protobuf
service AlgorithmService {
  rpc Process(ProcessRequest) returns (ProcessResponse);
  rpc Validate(ValidateRequest) returns (ValidateResponse);
  rpc HealthCheck(HealthCheckRequest) returns (HealthCheckResponse);
}

message ProcessRequest {
  string data = 1;
  map<string, string> options = 2;
}

message ProcessResponse {
  bool success = 1;
  string result = 2;
  string error_message = 3;
  double processing_time = 4;
}
```

## 错误处理

### 通用错误码
- **400**: 请求参数错误
- **500**: 内部服务器错误
- **503**: 服务不可用
- **504**: 处理超时

### 错误响应格式
```json
{
  "success": false,
  "error": {
    "code": "INVALID_INPUT",
    "message": "输入数据格式错误",
    "details": {...}
  }
}
```

## 性能优化

### 内存管理
- 使用流式处理大文件
- 及时释放不再使用的资源
- 配置适当的内存限制

### 并发处理
- 使用异步 I/O 操作
- 实现请求队列和限流
- 配置适当的线程池大小

### 缓存策略
- 缓存频繁使用的计算结果
- 使用 Redis 作为分布式缓存
- 实现缓存失效策略

## 监控和日志

### 健康检查
```
GET /health
```

### 指标收集
- 请求处理时间
- 内存使用情况
- CPU 使用率
- 错误率统计

### 日志格式
```json
{
  "timestamp": "2024-01-01T00:00:00Z",
  "level": "INFO",
  "service": "pdf-processor",
  "message": "Processing PDF document",
  "request_id": "uuid",
  "processing_time": 1.23
}
```

## 部署配置

### Docker 配置示例
```dockerfile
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

# 健康检查
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8000/health || exit 1

# 启动命令
CMD ["uv", "run", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 环境变量配置
```env
# 服务配置
SERVICE_NAME=pdf-processor
SERVICE_PORT=8000

# 日志配置
LOG_LEVEL=INFO
LOG_FORMAT=json

# 性能配置
MAX_WORKERS=4
REQUEST_TIMEOUT=30

# 外部服务配置
REDIS_URL=redis://redis:6379
DATABASE_URL=postgresql://user:pass@db:5432/service_db
```

## 测试策略

### 单元测试
- 测试核心处理逻辑
- 测试数据验证
- 测试错误处理

### 集成测试
- 测试完整的 API 流程
- 测试与其他服务的交互
- 测试数据库操作

### 性能测试
- 测试并发处理能力
- 测试内存使用情况
- 测试响应时间

### 测试数据
- 使用真实的文档样本
- 覆盖不同的文件格式
- 包含边界情况和错误场景

## 开发最佳实践

### 代码质量
- 遵循 Python PEP 8 规范
- 使用类型注解
- 编写完整的文档字符串
- 保持代码简洁和可读性

### 错误处理
- 使用明确的异常类型
- 提供详细的错误信息
- 实现优雅的降级策略
- 记录完整的错误上下文

### 性能优化
- 使用异步处理 I/O 操作
- 实现合理的缓存策略
- 优化内存使用
- 监控关键性能指标

### 安全性
- 验证所有输入数据
- 限制文件大小和类型
- 实现适当的访问控制
- 保护敏感配置信息

## 快速开始

1. **选择服务**: 进入相应的服务目录
2. **环境设置**: 使用 UV 创建虚拟环境并安装依赖
3. **配置服务**: 设置必要的环境变量
4. **启动服务**: 运行开发服务器
5. **测试功能**: 使用 API 测试工具验证服务功能
6. **部署服务**: 构建 Docker 镜像并部署

算法服务提供了专业的文档处理和分析能力，通过标准化的接口与后端系统集成，支持灵活的服务扩展和独立部署。