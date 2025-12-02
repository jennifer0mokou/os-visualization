"""
IPC 模拟器 - 实现进程间通信机制
"""

import asyncio
import time
from typing import Dict, List, Optional, Callable, Any
from queue import Queue
from ..models.schemas import IPCMessage, Process, SimulationState

class IPCSimulator:
    """IPC 模拟器 - 生产者消费者模型"""

    def __init__(self):
        self.message_queue: Queue = Queue(maxsize=10)  # 消息队列，容量为10
        self.messages: List[IPCMessage] = []
        self.producer_process: Optional[Process] = None
        self.consumer_process: Optional[Process] = None
        self.is_running = False
        self.event_callbacks: Dict[str, List[Callable]] = {
            "message_sent": [],
            "message_received": [],
            "queue_full": [],
            "queue_empty": []
        }

    def add_event_listener(self, event: str, callback: Callable):
        """添加事件监听器"""
        if event in self.event_callbacks:
            self.event_callbacks[event].append(callback)

    def _emit_event(self, event: str, data: Dict):
        """触发事件"""
        for callback in self.event_callbacks[event]:
            try:
                callback(data)
            except Exception as e:
                print(f"Event callback error: {e}")

    def set_producer(self, process: Process):
        """设置生产者进程"""
        self.producer_process = process

    def set_consumer(self, process: Process):
        """设置消费者进程"""
        self.consumer_process = process

    def send_message(self, content: Any, sender: str) -> bool:
        """发送消息"""
        if self.message_queue.full():
            self._emit_event("queue_full", {"timestamp": time.time()})
            return False

        message = IPCMessage(
            id=f"msg_{len(self.messages)}",
            content=content,
            sender=sender,
            receiver=self.consumer_process.name if self.consumer_process else "unknown",
            timestamp=time.time()
        )

        self.message_queue.put(message)
        self.messages.append(message)

        self._emit_event("message_sent", {"message": message})
        return True

    def receive_message(self) -> Optional[IPCMessage]:
        """接收消息"""
        if self.message_queue.empty():
            self._emit_event("queue_empty", {"timestamp": time.time()})
            return None

        message = self.message_queue.get()
        self._emit_event("message_received", {"message": message})
        return message

    def get_queue_status(self) -> Dict[str, Any]:
        """获取队列状态"""
        return {
          "is_running": self.is_running,
          "queue_size": self.message_queue.qsize(),
          "max_size": self.message_queue.maxsize,
          "is_full": self.message_queue.full(),
          "is_empty": self.message_queue.empty(),
          "producer_id": self.producer_process.id if self.producer_process else None,
          "consumer_id": self.consumer_process.id if self.consumer_process else None,
          "messages": [
            msg.dict() for msg in list(self.messages[-10:])
          ],  # 最近10条消息
        }

    async def start_simulation(self, producer_interval: float = 1.0, consumer_interval: float = 1.5):
        """启动IPC模拟"""
        if self.is_running:
            return

        self.is_running = True
        message_counter = 0

        while self.is_running:
            # 生产者发送消息
            if self.producer_process and not self.message_queue.full():
                content = f"Message {message_counter}"
                if self.send_message(content, self.producer_process.name):
                    message_counter += 1

            await asyncio.sleep(producer_interval)

            # 消费者接收消息
            if self.consumer_process and not self.message_queue.empty():
                message = self.receive_message()
                if message:
                    print(f"Consumer {self.consumer_process.name} received: {message.content}")

            await asyncio.sleep(consumer_interval)

    def stop_simulation(self):
        """停止IPC模拟"""
        self.is_running = False

    def reset(self):
        """重置IPC模拟器"""
        self.message_queue = Queue(maxsize=10)
        self.messages.clear()
        self.producer_process = None
        self.consumer_process = None
        self.is_running = False

# 全局IPC模拟器实例
ipc_simulator = IPCSimulator()
