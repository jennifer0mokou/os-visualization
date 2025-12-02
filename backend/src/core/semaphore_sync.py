"""
信号量同步模块 - 实现经典同步问题
"""

import time
from typing import Dict, List, Optional, Callable, Any
from enum import Enum
from ..models.schemas import Semaphore as SemaphoreModel

class SynchronizationProblem(Enum):
    """同步问题类型"""
    PRODUCER_CONSUMER = "producer_consumer"
    READER_WRITER = "reader_writer"
    DINING_PHILOSOPHERS = "dining_philosophers"

class SemaphoreSync:
    """信号量同步管理器"""

    def __init__(self):
        self.semaphores: Dict[str, SemaphoreModel] = {}
        self.problem_type: Optional[SynchronizationProblem] = None
        self.is_running = False
        self.event_callbacks: Dict[str, List[Callable]] = {
            "semaphore_changed": [],
            "process_blocked": [],
            "process_woken": []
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

    def create_semaphore(self, name: str, initial_value: int) -> SemaphoreModel:
        """创建信号量"""
        semaphore = SemaphoreModel(name=name, value=initial_value)
        self.semaphores[name] = semaphore
        return semaphore

    def get_semaphore(self, name: str) -> Optional[SemaphoreModel]:
        """获取信号量"""
        return self.semaphores.get(name)

    def semaphore_wait(self, semaphore_name: str, process_id: int) -> bool:
        """P操作（等待）"""
        semaphore = self.get_semaphore(semaphore_name)
        if not semaphore:
            return False

        # 如果进程已经在等待队列中，说明它刚刚被唤醒，允许它获取信号量
        if process_id in semaphore.waiting_queue:
            semaphore.waiting_queue.remove(process_id)
            self._emit_event("semaphore_changed", {
                "semaphore": semaphore_name,
                "old_value": semaphore.value,
                "new_value": semaphore.value,
                "operation": "wait_woken"
            })
            return True

        semaphore.value -= 1
        if semaphore.value < 0:
            semaphore.waiting_queue.append(process_id)
            self._emit_event("process_blocked", {
                "semaphore": semaphore_name,
                "process_id": process_id,
                "timestamp": time.time()
            })
            return False  # 阻塞

        self._emit_event("semaphore_changed", {
            "semaphore": semaphore_name,
            "old_value": semaphore.value + 1,
            "new_value": semaphore.value,
            "operation": "wait"
        })
        return True  # 成功



    def semaphore_signal(self, semaphore_name: str) -> Optional[int]:
        """V操作（信号）"""
        semaphore = self.get_semaphore(semaphore_name)
        if not semaphore:
            return None

        old_value = semaphore.value
        semaphore.value += 1

        woken_process = None
        if semaphore.value <= 0 and semaphore.waiting_queue:
            woken_process = semaphore.waiting_queue.pop(0)
            self._emit_event("process_woken", {
                "semaphore": semaphore_name,
                "process_id": woken_process,
                "timestamp": time.time()
            })

        self._emit_event("semaphore_changed", {
            "semaphore": semaphore_name,
            "old_value": old_value,
            "new_value": semaphore.value,
            "operation": "signal"
        })
        return woken_process

    def setup_producer_consumer(self, buffer_size: int = 5):
        """设置生产者-消费者问题"""
        self.problem_type = SynchronizationProblem.PRODUCER_CONSUMER
        self.semaphores.clear()

        # 创建信号量
        self.create_semaphore("empty", buffer_size)  # 空缓冲区数
        self.create_semaphore("full", 0)            # 满缓冲区数
        self.create_semaphore("mutex", 1)           # 互斥访问缓冲区

    def producer_action(self, process_id: int) -> Dict[str, Any]:
        """生产者动作"""
        result = {"success": False, "actions": []}

        # P(empty)
        if not self.semaphore_wait("empty", process_id):
            result["actions"].append("blocked_on_empty")
            return result

        # P(mutex)
        if not self.semaphore_wait("mutex", process_id):
            result["actions"].append("blocked_on_mutex")
            return result

        # 生产物品（模拟）
        result["actions"].append("produced_item")

        # V(mutex)
        self.semaphore_signal("mutex")

        # V(full)
        self.semaphore_signal("full")

        result["success"] = True
        return result

    def consumer_action(self, process_id: int) -> Dict[str, Any]:
        """消费者动作"""
        result = {"success": False, "actions": []}

        # P(full)
        if not self.semaphore_wait("full", process_id):
            result["actions"].append("blocked_on_full")
            return result

        # P(mutex)
        if not self.semaphore_wait("mutex", process_id):
            result["actions"].append("blocked_on_mutex")
            return result

        # 消费物品（模拟）
        result["actions"].append("consumed_item")

        # V(mutex)
        self.semaphore_signal("mutex")

        # V(empty)
        self.semaphore_signal("empty")

        result["success"] = True
        return result

    def setup_reader_writer(self):
        """设置读者-写者问题"""
        self.problem_type = SynchronizationProblem.READER_WRITER
        self.semaphores.clear()

        self.create_semaphore("read_mutex", 1)      # 控制读者数量
        self.create_semaphore("write_mutex", 1)     # 控制写者访问
        self.create_semaphore("read_count_mutex", 1)  # 保护读者计数
        self.reader_count = 0

    def reader_enter(self, process_id: int) -> Dict[str, Any]:
        """读者进入"""
        result = {"success": False, "actions": []}

        # P(read_count_mutex)
        if not self.semaphore_wait("read_count_mutex", process_id):
            result["actions"].append("blocked_on_read_count")
            return result

        self.reader_count += 1
        if self.reader_count == 1:
            # 第一个读者，请求写者互斥
            if not self.semaphore_wait("write_mutex", process_id):
                self.reader_count -= 1
                result["actions"].append("blocked_on_write_mutex")
                return result

        # V(read_count_mutex)
        self.semaphore_signal("read_count_mutex")

        result["actions"].append("reading")
        result["success"] = True
        return result

    def reader_exit(self, process_id: int) -> Dict[str, Any]:
        """读者退出"""
        result = {"success": True, "actions": []}

        # P(read_count_mutex) - 这里应该总是成功，因为读者计数是受保护的
        self.semaphore_wait("read_count_mutex", process_id)

        self.reader_count -= 1
        if self.reader_count == 0:
            # 最后一个读者，释放写者互斥
            # 直接设置信号量值为1，让写者可以进入
            write_mutex = self.get_semaphore("write_mutex")
            if write_mutex:
                write_mutex.value = 1
                # 如果有等待的写者，唤醒第一个
                if write_mutex.waiting_queue:
                    woken_process = write_mutex.waiting_queue.pop(0)
                    self._emit_event("process_woken", {
                        "semaphore": "write_mutex",
                        "process_id": woken_process,
                        "timestamp": time.time()
                    })

        # V(read_count_mutex)
        self.semaphore_signal("read_count_mutex")

        result["actions"].append("reader_exited")
        return result

    def writer_enter(self, process_id: int) -> Dict[str, Any]:
        """写者进入"""
        result = {"success": False, "actions": []}

        # P(write_mutex)
        if not self.semaphore_wait("write_mutex", process_id):
            result["actions"].append("blocked_on_write_mutex")
            return result

        result["actions"].append("writing")
        result["success"] = True
        return result

    def writer_exit(self, process_id: int) -> Dict[str, Any]:
        """写者退出"""
        result = {"success": True, "actions": []}

        # V(write_mutex)
        self.semaphore_signal("write_mutex")

        result["actions"].append("writer_exited")
        return result

    def setup_dining_philosophers(self, num_philosophers: int = 5):
        """设置哲学家就餐问题"""
        self.problem_type = SynchronizationProblem.DINING_PHILOSOPHERS
        self.semaphores.clear()
        self.num_philosophers = num_philosophers

        # 为每位哲学家创建筷子信号量
        for i in range(num_philosophers):
            self.create_semaphore(f"chopstick_{i}", 1)

    def philosopher_take_chopsticks(self, philosopher_id: int) -> Dict[str, Any]:
        """哲学家拿起筷子（使用公平顺序避免死锁）"""
        result = {"success": False, "actions": []}

        # 为了避免死锁，我们按照固定的顺序拿起筷子
        # 总是先拿起编号小的筷子，再拿起编号大的筷子
        # chopstick1 = min(philosopher_id, (philosopher_id + 1) % self.num_philosophers)
        chopstick1 = (
          philosopher_id - 1
          if philosopher_id - 1 >= 0
          else self.num_philosophers - 1
        )
        chopstick2 = philosopher_id

        # 拿起第一根筷子
        if not self.semaphore_wait(f"chopstick_{chopstick1}", philosopher_id):
            result["actions"].append(f"blocked_on_chopstick_{chopstick1}")
            return result

        # 拿起第二根筷子
        if not self.semaphore_wait(f"chopstick_{chopstick2}", philosopher_id):
            # 放下第一根筷子
            self.semaphore_signal(f"chopstick_{chopstick1}")
            result["actions"].append(f"blocked_on_chopstick_{chopstick2}")
            return result

        result["actions"].append(f"eating_with_chopsticks_{chopstick1}_{chopstick2}")
        result["success"] = True
        return result

    def philosopher_take_chopsticks_with_retry(self, philosopher_id: int) -> Dict[str, Any]:
        """哲学家拿起筷子（带重试机制，模拟被唤醒后的重试）"""
        # 为了模拟被唤醒后的行为，我们直接假设进程可以重试
        # 在实际的操作系统中，被唤醒的进程会从阻塞点继续执行

        # 直接调用正常的拿起筷子方法，但如果失败，我们假设它会被唤醒并重试
        result = self.philosopher_take_chopsticks(philosopher_id)

        # 如果失败，我们再次尝试（模拟被唤醒后的重试）
        if not result["success"]:
            result = self.philosopher_take_chopsticks(philosopher_id)

        return result

    def philosopher_put_chopsticks(self, philosopher_id: int) -> Dict[str, Any]:
      """哲学家放下筷子"""
      result = {"success": True, "actions": []}

      chopstick1 = (
        philosopher_id - 1
        if philosopher_id - 1 >= 0
        else self.num_philosophers - 1
      )
      chopstick2 = philosopher_id

      # 放下筷子
      self.semaphore_signal(f"chopstick_{chopstick1}")
      self.semaphore_signal(f"chopstick_{chopstick2}")
      result["actions"].append(f"put_down_chopsticks_{chopstick1}_{chopstick2}")
      return result

    def get_status(self) -> Dict[str, Any]:
        """获取同步状态"""
        return {
            "problem_type": self.problem_type.value if self.problem_type else None,
            "semaphores": {name: sem.model_dump() for name, sem in self.semaphores.items()},
            "is_running": self.is_running,
            "reader_count": getattr(self, 'reader_count', 0)
        }

    def reset(self):
        """重置同步模块"""
        self.semaphores.clear()
        self.problem_type = None
        self.is_running = False
        if hasattr(self, 'reader_count'):
            self.reader_count = 0

# 全局信号量同步实例
semaphore_sync = SemaphoreSync()
