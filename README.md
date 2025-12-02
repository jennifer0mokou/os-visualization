# 操作系统综合实验可视化系统

## 项目简介

这是一个完整的操作系统综合实验可视化系统，采用前后端分离架构，实现操作系统核心概念的可视化教学演示。

## 系统架构

```
os-mokou-visualization/
├── backend/              # 后端服务 (Python + FastAPI)
│   ├── src/
│   │   ├── api/          # REST API 接口
│   │   ├── core/         # 核心算法实现
│   │   ├── models/       # 数据模型定义
│   │   └── main.py       # 应用入口
│   └── pyproject.toml    # 项目配置
├── frontend/             # 前端界面 (Next.js + ECharts)
└── README.md             # 项目文档
```

## 核心功能模块

### 1. 进程与线程管理
- **五态模型**: 新建 → 就绪 → 运行 → 阻塞 → 终止
- **状态转换**: 可视化展示进程状态变化过程
- **生命周期管理**: 创建、启动、暂停、阻塞、唤醒、终止

### 2. 进程间通信（IPC）
- **通信机制**: 消息队列、共享内存、管道等
- **生产者-消费者模型**: 经典同步问题演示
- **数据流可视化**: 实时显示通信数据传输

### 3. 信号量同步机制
- **经典问题**: 生产者-消费者、读者-写者、哲学家就餐
- **P/V 操作**: 信号量值的动态变化
- **阻塞队列**: 可视化进程阻塞和唤醒过程

### 4. CPU 调度算法
- **调度算法**:
  - 先来先服务（FCFS）
  - 时间片轮转（RR）
  - 最短作业优先（SJF）
  - 优先级调度
- **性能指标**: 平均等待时间、周转时间
- **甘特图**: 动态调度过程可视化

## 技术栈

### 后端 (已完成)
- **语言**: Python 3.11+
- **框架**: FastAPI
- **包管理**: uv
- **数据验证**: Pydantic
- **异步处理**: asyncio
- **实时通信**: WebSocket (预留接口)

### 前端 (已完成)
- **框架**: Next.js 14+
- **包管理**: pnpm
- **可视化**: ECharts
- **UI组件**: Tailwind CSS
- **状态管理**: React Hooks

## 快速开始

### 后端开发环境

1. **环境要求**
   - Python 3.11+
   - uv 包管理器

2. **安装依赖**
   ```bash
   cd backend
   uv sync
   ```

3. **启动服务**
   ```bash
   uv run uvicorn src.main:app --host 127.0.0.1 --port 8000 --reload
   ```

4. **访问接口**
   - API 文档: http://127.0.0.1:8000/docs
   - 健康检查: http://127.0.0.1:8000/health

### 前端开发环境

1. **环境要求**
   - Node.js 18+
   - pnpm 包管理器

2. **安装依赖**
   ```bash
   cd frontend
   pnpm install
   ```

3. **启动开发服务器**
   ```bash
   pnpm dev
   ```

4. **访问应用**
   - 本地开发: http://localhost:3000
   - 生产构建: `pnpm build && pnpm start`

## API 接口概览

### 进程管理
```http
GET    /api/process/           # 获取进程列表
POST   /api/process/create     # 创建进程
POST   /api/process/{id}/start # 启动进程
DELETE /api/process/{id}       # 终止进程
```

### IPC 通信
```http
POST   /api/ipc/start          # 启动 IPC 模拟
GET    /api/ipc/status         # 获取通信状态
POST   /api/ipc/send           # 发送消息
```

### 信号量同步
```http
POST   /api/semaphore/setup/{type}    # 设置同步问题
POST   /api/semaphore/producer/{id}   # 生产者动作
GET    /api/semaphore/status          # 获取信号量状态
```

### CPU 调度
```http
POST   /api/scheduler/config          # 配置算法
POST   /api/scheduler/process         # 添加进程
POST   /api/scheduler/schedule        # 执行调度
```

## 开发进度

### ✅ 已完成
- [x] 后端项目架构搭建
- [x] 核心算法实现 (进程管理、IPC、信号量、调度算法)
- [x] REST API 接口开发
- [x] 数据模型定义
- [x] 前端界面开发 (Next.js + ECharts)
- [x] 可视化图表组件
- [x] UI/UX 设计与实现
- [x] 项目文档编写

### 🔄 进行中
- [ ] WebSocket 实时通信
- [ ] API 集成测试

### 📋 待完成
- [ ] 单元测试编写
- [ ] Docker 容器化
- [ ] CI/CD 部署配置

## 使用示例

### 创建进程并启动调度

```bash
# 1. 创建进程
curl -X POST "http://127.0.0.1:8000/api/process/create" \
  -H "Content-Type: application/json" \
  -d '{"name": "P1", "burst_time": 8.0, "priority": 2}'

# 2. 配置调度算法
curl -X POST "http://127.0.0.1:8000/api/scheduler/config" \
  -H "Content-Type: application/json" \
  -d '{"algorithm": "sjf"}'

# 3. 执行调度
curl -X POST "http://127.0.0.1:8000/api/scheduler/schedule"
```

### 信号量同步演示

```bash
# 设置生产者-消费者问题
curl -X POST "http://127.0.0.1:8000/api/semaphore/setup/producer_consumer"

# 执行生产者动作
curl -X POST "http://127.0.0.1:8000/api/semaphore/producer/1"

# 查看信号量状态
curl http://127.0.0.1:8000/api/semaphore/status
```

## 项目特色

1. **教育导向**: 专为操作系统课程设计，提供直观的可视化教学
2. **模块化设计**: 核心算法与 API 接口分离，便于扩展和维护
3. **实时交互**: 支持实时状态监控和动态演示
4. **算法完整**: 实现操作系统经典算法和同步问题
5. **前后端分离**: 现代化的架构设计，支持分布式部署

## 许可证

本项目仅用于教育和学习目的。

## 贡献指南

欢迎提交 Issue 和 Pull Request 来改进这个项目！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 联系我们

- 项目地址: [GitHub Repository]
- 问题反馈: [GitHub Issues]
- 邮箱: [your-email@example.com]

---

**注意**: 当前后端和前端均已完成开发。如需了解详细的 API 文档，请查看 `backend/README.md`。前端详细文档请查看 `frontend/README.md`。
