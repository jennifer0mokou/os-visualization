# 操作系统综合实验可视化系统 - 后端

## 项目概述

这是一个基于 FastAPI 的操作系统综合实验可视化系统后端，提供进程管理、进程间通信、信号量同步和 CPU 调度算法的可视化演示。

## 功能特性

### 1. 进程与线程管理
- ✅ 进程五态模型（新建、就绪、运行、阻塞、终止）
- ✅ 进程状态转换管理
- ✅ 进程生命周期控制

### 2. 进程间通信（IPC）
- ✅ 生产者-消费者模型
- ✅ 消息队列机制
- ✅ 实时通信状态监控

### 3. 信号量同步机制
- ✅ 生产者-消费者问题
- ✅ 读者-写者问题
- ✅ 哲学家就餐问题
- ✅ P/V 操作模拟

### 4. CPU 调度算法
- ✅ 先来先服务（FCFS）
- ✅ 时间片轮转（RR）
- ✅ 最短作业优先（SJF）
- ✅ 优先级调度
- ✅ 甘特图生成
- ✅ 性能指标计算

## 技术栈

- **Python**: 3.11+
- **Web框架**: FastAPI
- **包管理**: uv
- **数据验证**: Pydantic
- **异步支持**: asyncio
- **实时通信**: WebSocket (预留接口)

## 项目结构

```
backend/
├── src/
│   ├── api/              # API 路由层
│   │   ├── process.py    # 进程管理 API
│   │   ├── ipc.py        # IPC 通信 API
│   │   ├── semaphore.py  # 信号量同步 API
│   │   └── scheduler.py  # CPU 调度 API
│   ├── core/             # 核心算法层
│   │   ├── process_manager.py    # 进程管理器
│   │   ├── ipc_simulator.py      # IPC 模拟器
│   │   ├── semaphore_sync.py     # 信号量同步
│   │   └── cpu_scheduler.py      # CPU 调度器
│   ├── models/           # 数据模型
│   │   └── schemas.py    # Pydantic 模型定义
│   ├── utils/            # 工具函数 (预留)
│   └── main.py           # FastAPI 应用入口
├── tests/                # 测试目录 (预留)
├── pyproject.toml        # 项目配置
└── README.md             # 项目文档
```

## 安装与运行

### 环境要求

- Python 3.11+
- uv 包管理器

### 安装步骤

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd os-mokou-visualization/backend
   ```

2. **安装依赖**
   ```bash
   uv sync
   ```

3. **启动开发服务器**
   ```bash
   uv run uvicorn src.main:app --host 127.0.0.1 --port 8000 --reload
   ```

4. **访问 API 文档**
   - Swagger UI: http://127.0.0.1:8000/docs
   - ReDoc: http://127.0.0.1:8000/redoc

## API 接口文档

### 进程管理 API (`/api/process`)

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | `/` | 获取所有进程状态 |
| POST | `/create` | 创建新进程 |
| POST | `/{id}/start` | 启动进程 |
| POST | `/{id}/pause` | 暂停进程 |
| POST | `/{id}/block` | 阻塞进程 |
| POST | `/{id}/wake` | 唤醒进程 |
| DELETE | `/{id}` | 终止进程 |
| POST | `/reset` | 重置所有进程 |

### IPC 通信 API (`/api/ipc`)

| 方法 | 端点 | 描述 |
|------|------|------|
| POST | `/start` | 启动 IPC 模拟 |
| POST | `/stop` | 停止 IPC 模拟 |
| GET | `/status` | 获取队列状态 |
| POST | `/send` | 发送消息 |
| GET | `/receive` | 接收消息 |
| POST | `/reset` | 重置 IPC 模拟器 |

### 信号量同步 API (`/api/semaphore`)

| 方法 | 端点 | 描述 |
|------|------|------|
| POST | `/setup/{problem_type}` | 设置同步问题 |
| POST | `/producer/{id}` | 生产者动作 |
| POST | `/consumer/{id}` | 消费者动作 |
| POST | `/reader/{id}/enter` | 读者进入 |
| POST | `/reader/{id}/exit` | 读者退出 |
| POST | `/writer/{id}/enter` | 写者进入 |
| POST | `/writer/{id}/exit` | 写者退出 |
| POST | `/philosopher/{id}/take` | 哲学家拿筷子 |
| POST | `/philosopher/{id}/put` | 哲学家放筷子 |
| GET | `/status` | 获取信号量状态 |
| POST | `/reset` | 重置同步模块 |

### CPU 调度 API (`/api/scheduler`)

| 方法 | 端点 | 描述 |
|------|------|------|
| POST | `/processes` | 批量添加进程 |
| POST | `/process` | 添加单个进程 |
| POST | `/config` | 配置调度算法 |
| POST | `/schedule` | 执行调度 |
| GET | `/processes` | 获取进程列表 |
| DELETE | `/processes` | 清空进程列表 |
| GET | `/algorithms` | 获取可用算法 |

## 使用示例

### 创建进程
```bash
curl -X POST "http://127.0.0.1:8000/api/process/create" \
  -H "Content-Type: application/json" \
  -d '{"name": "Process1", "burst_time": 10.0, "priority": 1}'
```

### 配置 CPU 调度
```bash
curl -X POST "http://127.0.0.1:8000/api/scheduler/config" \
  -H "Content-Type: application/json" \
  -d '{"algorithm": "rr", "time_quantum": 2}'
```

### 执行调度
```bash
curl -X POST "http://127.0.0.1:8000/api/scheduler/schedule"
```

## 开发说明

### 添加新功能

1. **核心算法**: 在 `src/core/` 目录下实现
2. **API 接口**: 在 `src/api/` 目录下添加路由
3. **数据模型**: 在 `src/models/schemas.py` 中定义

### 运行测试

```bash
# 预留测试框架
uv run pytest
```

### 代码格式化

```bash
# 使用 ruff 格式化代码 (如需要)
uv add ruff --dev
uv run ruff check .
uv run ruff format .
```

## 部署说明

### 生产环境部署

1. **使用 Gunicorn + Uvicorn**
   ```bash
   uv run gunicorn src.main:app -w 4 -k uvicorn.workers.UvicornWorker
   ```

2. **使用 Docker**
   ```dockerfile
   FROM python:3.11-slim
   WORKDIR /app
   COPY . .
   RUN pip install uv && uv sync
   CMD ["uv", "run", "uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000"]
   ```

## 许可证

本项目仅用于教育和学习目的。

## 贡献

欢迎提交 Issue 和 Pull Request。

## 联系方式

如有问题请通过 GitHub Issues 联系。
