# 操作系统综合实验可视化系统 - 前端

这是操作系统综合实验可视化系统的前端部分，基于 Next.js 14+ 和 ECharts 构建，提供直观的可视化教学界面。

## 项目简介

前端采用现代化的 React 架构，结合 ECharts 可视化库，实现操作系统核心概念的交互式演示，包括：

- **进程与线程管理**: 五态模型可视化、状态转换动画
- **进程间通信 (IPC)**: 消息队列、共享内存等通信机制演示
- **信号量同步机制**: 生产者-消费者、读者-写者、哲学家就餐等经典问题
- **CPU 调度算法**: FCFS、RR、SJF 等算法的甘特图展示

## 技术栈

- **框架**: Next.js 14+ (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **可视化**: ECharts
- **状态管理**: React Hooks
- **包管理**: pnpm
- **代码规范**: ESLint

## 项目结构

```
frontend/
├── src/
│   ├── app/                    # Next.js App Router 页面
│   │   ├── layout.tsx         # 根布局
│   │   ├── page.tsx           # 首页
│   │   ├── ipc/               # IPC 通信页面
│   │   ├── semaphore/         # 信号量同步页面
│   │   ├── scheduler/         # CPU 调度页面
│   │   └── process/           # 进程管理页面
│   ├── components/            # React 组件
│   │   ├── ipc/               # IPC 相关组件
│   │   ├── semaphore/         # 信号量相关组件
│   │   ├── scheduler/         # 调度相关组件
│   │   └── process/           # 进程相关组件
│   ├── hooks/                 # 自定义 React Hooks
│   │   ├── useIPCAPI.ts       # IPC API 调用
│   │   ├── useSemaphoreAPI.ts # 信号量 API 调用
│   │   └── useSchedulerAPI.ts # 调度 API 调用
│   ├── lib/                   # 工具库
│   │   ├── types.ts           # TypeScript 类型定义
│   │   └── utils.ts           # 工具函数
│   └── stores/                # 状态管理 (预留)
├── public/                    # 静态资源
├── package.json               # 项目配置
├── tsconfig.json              # TypeScript 配置
├── tailwind.config.ts         # Tailwind CSS 配置
└── next.config.ts             # Next.js 配置
```

## 快速开始

### 环境要求

- Node.js 18+
- pnpm 包管理器

### 安装依赖

```bash
pnpm install
```

### 启动开发服务器

```bash
pnpm dev
```

### 访问应用

- 本地开发: http://localhost:3000
- 生产构建: `pnpm build && pnpm start`

## 主要功能模块

### 1. 进程与线程管理

**页面**: `/process`

- 进程状态机图展示
- 进程生命周期管理
- 状态转换动画演示

### 2. 进程间通信 (IPC)

**页面**: `/ipc`

- **通信机制选择**: 消息队列、共享内存、管道
- **可视化组件**:
  - `IPCManager`: 主管理组件
  - `IPCVisualization`: 数据流图表
  - `IPCControlPanel`: 控制面板
  - `MessageSender`: 消息发送器

### 3. 信号量同步机制

**页面**: `/semaphore`

- **经典同步问题**:
  - 生产者-消费者问题
  - 读者-写者问题
  - 哲学家就餐问题
- **可视化组件**:
  - `SemaphoreManager`: 主管理组件
  - `ProblemSelector`: 问题选择器
  - `ProcessControls`: 进程控制按钮
  - `SemaphoreVisualization`: 信号量状态图表

### 4. CPU 调度算法

**页面**: `/scheduler`

- **支持算法**:
  - 先来先服务 (FCFS)
  - 时间片轮转 (RR)
  - 最短作业优先 (SJF)
- **可视化组件**:
  - `SchedulerManager`: 主管理组件
  - `AlgorithmSelector`: 算法选择器
  - `ProcessTable`: 进程管理表格
  - `GanttChart`: 甘特图展示
  - `SchedulingResults`: 调度结果统计

## API 集成

前端通过自定义 Hooks 与后端 API 进行通信：

```typescript
// IPC API 调用示例
import { useIPCAPI } from '@/hooks/useIPCAPI';

const { startIPC, sendMessage, status } = useIPCAPI();
```

### API Hooks

- `useIPCAPI`: IPC 通信相关 API
- `useSemaphoreAPI`: 信号量同步相关 API
- `useSchedulerAPI`: CPU 调度相关 API
- `useProcessAPI`: 进程管理相关 API

## 开发指南

### 添加新组件

1. 在对应模块目录下创建组件文件
2. 使用 TypeScript 进行类型定义
3. 遵循现有的命名和结构规范

### 添加新页面

1. 在 `src/app/` 下创建新的路由目录
2. 创建 `page.tsx` 文件
3. 可选: 创建 `layout.tsx` 自定义布局

### 样式规范

- 使用 Tailwind CSS 进行样式设计
- 遵循设计系统的一致性
- 响应式设计优先

## 构建和部署

### 生产构建

```bash
pnpm build
```

### 静态导出 (可选)

```bash
pnpm export
```

### 部署到 Vercel

```bash
pnpm deploy
```

## 开发脚本

```bash
# 开发服务器
pnpm dev

# 构建生产版本
pnpm build

# 启动生产服务器
pnpm start

# 代码检查
pnpm lint

# 类型检查
pnpm type-check
```

## 注意事项

1. **API 地址配置**: 默认连接到 `http://localhost:8000`，生产环境请配置环境变量
2. **浏览器兼容性**: 支持现代浏览器 (Chrome, Firefox, Safari, Edge)
3. **移动端适配**: 响应式设计，支持移动设备访问

## 相关链接

- [后端 API 文档](../backend/README.md)
- [Next.js 官方文档](https://nextjs.org/docs)
- [ECharts 官方文档](https://echarts.apache.org/)
- [Tailwind CSS 文档](https://tailwindcss.com/)

## 许可证

本项目仅用于教育和学习目的。
