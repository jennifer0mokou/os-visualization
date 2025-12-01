"""
进程间通信 API 路由
"""

import os
from fastapi import APIRouter, HTTPException, BackgroundTasks
from typing import Dict, Any
from ..core.ipc_simulator import ipc_simulator
from ..core.process_manager import process_manager

router = APIRouter()

# 检测是否在测试环境中运行
IS_TESTING = os.getenv("TESTING", "false").lower() == "true"

@router.post("/start")
async def start_ipc_simulation(background_tasks: BackgroundTasks):
    """启动IPC模拟"""
    try:
        # 创建生产者和消费者进程
        producer = process_manager.create_process("Producer", 10.0)
        consumer = process_manager.create_process("Consumer", 10.0)

        ipc_simulator.set_producer(producer)
        ipc_simulator.set_consumer(consumer)

        # 仅在非测试环境下启动后台模拟任务
        if not IS_TESTING:
            background_tasks.add_task(ipc_simulator.start_simulation)

        return {
            "message": "IPC模拟已启动",
            "producer_id": producer.id,
            "consumer_id": consumer.id
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/stop")
async def stop_ipc_simulation():
    """停止IPC模拟"""
    try:
        ipc_simulator.stop_simulation()
        return {"message": "IPC模拟已停止"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/status")
async def get_ipc_status() -> Dict[str, Any]:
    """获取IPC状态"""
    try:
        return ipc_simulator.get_queue_status()
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/send")
async def send_message(content: str, sender: str = "User"):
    """手动发送消息"""
    try:
        success = ipc_simulator.send_message(content, sender)
        if success:
            return {"message": "消息发送成功", "content": content}
        else:
            return {"message": "消息队列已满", "content": content}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/receive")
async def receive_message():
    """手动接收消息"""
    try:
        message = ipc_simulator.receive_message()
        if message:
            return {"message": "接收成功", "data": message.model_dump()}
        else:
            return {"message": "消息队列为空"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/reset")
async def reset_ipc():
    """重置IPC模拟器"""
    try:
        ipc_simulator.reset()
        return {"message": "IPC模拟器已重置"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
