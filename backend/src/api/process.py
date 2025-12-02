"""
进程管理 API 路由
"""

from fastapi import APIRouter, HTTPException
from typing import List
from ..models.schemas import Process, ProcessState
from ..core.process_manager import process_manager

router = APIRouter()

@router.get("/", response_model=List[Process])
async def get_processes():
    """获取所有进程状态"""
    return process_manager.get_all_processes()

@router.post("/create", response_model=Process)
async def create_process(name: str, burst_time: float, priority: int = 0):
    """创建新进程"""
    try:
        process = process_manager.create_process(name, burst_time, priority)
        return process
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/{process_id}/start", response_model=Process)
async def start_process(process_id: int):
    """启动进程"""
    try:
        process_manager.start_process(process_id)
        process = process_manager.get_process(process_id)
        return process
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/{process_id}/pause", response_model=Process)
async def pause_process(process_id: int):
    """暂停进程"""
    try:
        process_manager.pause_process(process_id)
        process = process_manager.get_process(process_id)
        return process
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/{process_id}/execute", response_model=Process)
async def execute_process(process_id: int, time_slice: float):
  """执行进程指定的时间片"""
  try:
    print("Executing process", process_id, "for time slice", time_slice)
    process_manager.execute_process(process_id, time_slice)
    process = process_manager.get_process(process_id)
    return process
  except ValueError as e:
    raise HTTPException(status_code=404, detail=str(e))
  except Exception as e:
    raise HTTPException(status_code=400, detail=str(e))

@router.post("/{process_id}/block", response_model=Process)
async def block_process(process_id: int):
    """阻塞进程"""
    try:
        process_manager.block_process(process_id)
        process = process_manager.get_process(process_id)
        return process
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/{process_id}/wake", response_model=Process)
async def wake_process(process_id: int):
    """唤醒进程"""
    try:
        process_manager.wake_process(process_id)
        process = process_manager.get_process(process_id)
        return process
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/{process_id}")
async def terminate_process(process_id: int):
    """终止进程"""
    try:
        process_manager.terminate_process(process_id)
        return {"message": f"进程 {process_id} 已终止"}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/reset")
async def reset_processes():
    """重置所有进程"""
    process_manager.reset()
    return {"message": "所有进程已重置"}

@router.get("/states/{state}", response_model=List[Process])
async def get_processes_by_state(state: ProcessState):
    """获取指定状态的进程"""
    return process_manager.get_processes_by_state(state)
