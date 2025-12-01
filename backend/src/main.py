"""
操作系统综合实验可视化系统后端主应用
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api import process, ipc, semaphore, scheduler

# 创建FastAPI应用实例
app = FastAPI(
    title="操作系统综合实验可视化系统",
    description="提供进程管理、IPC通信、信号量同步、CPU调度算法的可视化演示",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# 配置CORS中间件
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 在生产环境中应该设置具体的域名
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册API路由
app.include_router(process.router, prefix="/api/process", tags=["进程管理"])
app.include_router(ipc.router, prefix="/api/ipc", tags=["进程间通信"])
app.include_router(semaphore.router, prefix="/api/semaphore", tags=["信号量同步"])
app.include_router(scheduler.router, prefix="/api/scheduler", tags=["CPU调度"])

@app.get("/")
async def root():
    """根路径"""
    return {
        "message": "操作系统综合实验可视化系统后端API",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/health")
async def health_check():
    """健康检查"""
    return {"status": "healthy"}
