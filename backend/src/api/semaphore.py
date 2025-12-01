"""
信号量同步 API 路由
"""

from fastapi import APIRouter, HTTPException
from typing import Dict, Any
from ..core.semaphore_sync import SynchronizationProblem
from ..core.semaphore_sync import semaphore_sync

router = APIRouter()

@router.post("/setup/{problem_type}")
async def setup_problem(problem_type: SynchronizationProblem, buffer_size: int = 5, num_philosophers: int = 5):
    """设置同步问题"""
    try:
        if problem_type == SynchronizationProblem.PRODUCER_CONSUMER:
            semaphore_sync.setup_producer_consumer(buffer_size)
        elif problem_type == SynchronizationProblem.READER_WRITER:
            semaphore_sync.setup_reader_writer()
        elif problem_type == SynchronizationProblem.DINING_PHILOSOPHERS:
            semaphore_sync.setup_dining_philosophers(num_philosophers)

        return {
            "message": f"{problem_type.value} 问题已设置",
            "problem_type": problem_type.value
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/producer/{process_id}")
async def producer_action(process_id: int) -> Dict[str, Any]:
    """生产者动作"""
    try:
        result = semaphore_sync.producer_action(process_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/consumer/{process_id}")
async def consumer_action(process_id: int) -> Dict[str, Any]:
    """消费者动作"""
    try:
        result = semaphore_sync.consumer_action(process_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/reader/{process_id}/enter")
async def reader_enter(process_id: int) -> Dict[str, Any]:
    """读者进入"""
    try:
        result = semaphore_sync.reader_enter(process_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/reader/{process_id}/exit")
async def reader_exit(process_id: int) -> Dict[str, Any]:
    """读者退出"""
    try:
        result = semaphore_sync.reader_exit(process_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/writer/{process_id}/enter")
async def writer_enter(process_id: int) -> Dict[str, Any]:
    """写者进入"""
    try:
        result = semaphore_sync.writer_enter(process_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/writer/{process_id}/exit")
async def writer_exit(process_id: int) -> Dict[str, Any]:
    """写者退出"""
    try:
        result = semaphore_sync.writer_exit(process_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/philosopher/{philosopher_id}/take")
async def philosopher_take_chopsticks(philosopher_id: int) -> Dict[str, Any]:
    """哲学家拿起筷子"""
    try:
        result = semaphore_sync.philosopher_take_chopsticks(philosopher_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/philosopher/{philosopher_id}/put")
async def philosopher_put_chopsticks(philosopher_id: int) -> Dict[str, Any]:
    """哲学家放下筷子"""
    try:
        result = semaphore_sync.philosopher_put_chopsticks(philosopher_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/status")
async def get_semaphore_status() -> Dict[str, Any]:
    """获取信号量状态"""
    try:
        return semaphore_sync.get_status()
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/reset")
async def reset_semaphore():
    """重置信号量同步模块"""
    try:
        semaphore_sync.reset()
        return {"message": "信号量同步模块已重置"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
