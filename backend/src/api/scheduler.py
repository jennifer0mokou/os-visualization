"""
CPU 调度算法 API 路由
"""

from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
from ..models.schemas import Process, SchedulingResult, SchedulingConfig
from ..core.cpu_scheduler import cpu_scheduler

router = APIRouter()

@router.post("/processes", response_model=List[Process])
async def add_processes(processes: List[Dict[str, Any]]):
    """添加待调度进程"""
    try:
        process_objects = []
        for p_data in processes:
            process = Process(
                id=p_data.get("id", 0),
                name=p_data["name"],
                burst_time=p_data["burst_time"],
                remaining_time=p_data["burst_time"],
                priority=p_data.get("priority", 0),
                arrival_time=p_data.get("arrival_time", 0.0)
            )
            process_objects.append(process)

        cpu_scheduler.add_processes(process_objects)
        return cpu_scheduler.processes
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/config")
async def configure_scheduler(config: SchedulingConfig):
    """配置调度算法和参数"""
    try:
        time_quantum = config.time_quantum or 2
        cpu_scheduler.set_algorithm(config.algorithm, time_quantum)
        return {
            "message": f"调度算法已设置为 {config.algorithm.value}",
            "time_quantum": time_quantum
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/schedule", response_model=SchedulingResult)
async def start_scheduling():
    """执行调度"""
    try:
        if not cpu_scheduler.processes:
            raise HTTPException(status_code=400, detail="没有进程可调度")

        result = cpu_scheduler.schedule()
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/processes", response_model=List[Process])
async def get_processes():
    """获取当前进程列表"""
    return cpu_scheduler.processes

@router.delete("/processes")
async def clear_processes():
    """清空进程列表"""
    try:
        cpu_scheduler.reset()
        return {"message": "进程列表已清空"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/process")
async def add_single_process(
    name: str,
    burst_time: float,
    arrival_time: float = 0.0,
    priority: int = 0
):
    """添加单个进程"""
    try:
        process = Process(
            id=len(cpu_scheduler.processes) + 1,
            name=name,
            burst_time=burst_time,
            remaining_time=burst_time,
            arrival_time=arrival_time,
            priority=priority
        )
        cpu_scheduler.add_process(process)
        return process.model_dump()
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/algorithms")
async def get_available_algorithms():
    """获取可用的调度算法"""
    return {
        "algorithms": [
            {"name": "FCFS", "value": "fcfs", "description": "先来先服务"},
            {"name": "RR", "value": "rr", "description": "时间片轮转"},
            {"name": "SJF", "value": "sjf", "description": "最短作业优先"},
            {"name": "Priority", "value": "priority", "description": "优先级调度"}
        ]
    }
