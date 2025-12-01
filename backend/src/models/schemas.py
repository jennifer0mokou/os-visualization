"""
数据模型定义
"""

from enum import Enum
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class ProcessState(str, Enum):
    """进程状态枚举"""
    NEW = "new"           # 新建
    READY = "ready"       # 就绪
    RUNNING = "running"   # 运行
    BLOCKED = "blocked"   # 阻塞
    TERMINATED = "terminated"  # 终止


class Process(BaseModel):
    """进程模型"""
    id: int = Field(..., description="进程ID")
    name: str = Field(..., description="进程名称")
    state: ProcessState = Field(default=ProcessState.NEW, description="当前状态")
    priority: int = Field(default=0, description="优先级")
    arrival_time: float = Field(default=0.0, description="到达时间")
    burst_time: float = Field(..., description="执行时间")
    remaining_time: float = Field(..., description="剩余执行时间")
    start_time: Optional[float] = Field(default=None, description="开始执行时间")
    finish_time: Optional[float] = Field(default=None, description="完成时间")
    waiting_time: float = Field(default=0.0, description="等待时间")
    turnaround_time: float = Field(default=0.0, description="周转时间")


class IPCMessage(BaseModel):
    """IPC消息模型"""
    id: str = Field(..., description="消息ID")
    content: Any = Field(..., description="消息内容")
    sender: str = Field(..., description="发送者")
    receiver: str = Field(..., description="接收者")
    timestamp: float = Field(..., description="时间戳")


class Semaphore(BaseModel):
    """信号量模型"""
    name: str = Field(..., description="信号量名称")
    value: int = Field(..., description="信号量值")
    waiting_queue: List[int] = Field(default_factory=list, description="等待队列")


class SchedulingAlgorithm(str, Enum):
    """调度算法枚举"""
    FCFS = "fcfs"           # 先来先服务
    RR = "rr"              # 时间片轮转
    SJF = "sjf"            # 最短作业优先
    PRIORITY = "priority"  # 优先级调度


class SchedulingConfig(BaseModel):
    """调度配置"""
    algorithm: SchedulingAlgorithm = Field(..., description="调度算法")
    time_quantum: Optional[int] = Field(default=2, description="时间片大小(RR算法使用)")


class SchedulingResult(BaseModel):
    """调度结果"""
    processes: List[Process] = Field(..., description="进程列表")
    gantt_chart: List[Dict[str, Any]] = Field(default_factory=list, description="甘特图")
    average_waiting_time: float = Field(..., description="平均等待时间")
    average_turnaround_time: float = Field(..., description="平均周转时间")


class SimulationStatus(str, Enum):
    """模拟状态枚举"""
    STOPPED = "stopped"
    RUNNING = "running"
    PAUSED = "paused"


class SimulationState(BaseModel):
    """模拟状态"""
    status: SimulationStatus = Field(default=SimulationStatus.STOPPED, description="当前状态")
    current_time: float = Field(default=0.0, description="当前时间")
    step_count: int = Field(default=0, description="步骤计数")
