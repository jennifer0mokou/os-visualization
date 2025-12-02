"""
进程管理器 - 实现进程状态机和生命周期管理
"""

from typing import Dict, List, Optional, Callable
from ..models.schemas import Process, ProcessState, SimulationState

class ProcessManager:
    """进程管理器"""

    def __init__(self):
        self.processes: Dict[int, Process] = {}
        self.next_process_id = 1
        self.simulation_state = SimulationState()
        self.event_callbacks: Dict[str, List[Callable]] = {
            "process_created": [],
            "process_state_changed": [],
            "process_terminated": []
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

    def create_process(self, name: str, burst_time: float, priority: int = 0) -> Process:
        """创建新进程"""
        process = Process(
            id=self.next_process_id,
            name=name,
            burst_time=burst_time,
            remaining_time=burst_time,
            priority=priority,
            arrival_time=self.simulation_state.current_time
        )

        self.processes[process.id] = process
        self.next_process_id += 1

        self._emit_event("process_created", {"process": process})
        return process

    def get_process(self, process_id: int) -> Optional[Process]:
        """获取进程"""
        return self.processes.get(process_id)

    def get_all_processes(self) -> List[Process]:
        """获取所有进程"""
        return list(self.processes.values())

    def change_process_state(self, process_id: int, new_state: ProcessState):
        """改变进程状态"""
        process = self.get_process(process_id)
        if not process:
            raise ValueError(f"Process {process_id} not found")

        old_state = process.state
        process.state = new_state

        # 更新时间统计
        if new_state == ProcessState.RUNNING and old_state != ProcessState.RUNNING:
            if process.start_time is None:
                process.start_time = self.simulation_state.current_time
        elif new_state == ProcessState.TERMINATED:
            process.finish_time = self.simulation_state.current_time
            if process.start_time is not None:
                process.turnaround_time = process.finish_time - process.arrival_time
                process.waiting_time = process.turnaround_time - process.burst_time

        self._emit_event("process_state_changed", {
            "process": process,
            "old_state": old_state,
            "new_state": new_state
        })

    def start_process(self, process_id: int):
        """启动进程"""
        process = self.get_process(process_id)
        if not process:
            raise ValueError(f"Process {process_id} not found")

        if process.state == ProcessState.NEW:
            self.change_process_state(process_id, ProcessState.READY)

    def pause_process(self, process_id: int):
        """暂停进程"""
        process = self.get_process(process_id)
        if not process:
            raise ValueError(f"Process {process_id} not found")

        if process.state == ProcessState.RUNNING:
            self.change_process_state(process_id, ProcessState.READY)

    def block_process(self, process_id: int):
        """阻塞进程"""
        process = self.get_process(process_id)
        if not process:
            raise ValueError(f"Process {process_id} not found")

        if process.state in (ProcessState.RUNNING, ProcessState.READY):
            self.change_process_state(process_id, ProcessState.BLOCKED)

    def wake_process(self, process_id: int):
        """唤醒进程"""
        process = self.get_process(process_id)
        if not process:
            raise ValueError(f"Process {process_id} not found")

        if process.state == ProcessState.BLOCKED:
            self.change_process_state(process_id, ProcessState.READY)

    def terminate_process(self, process_id: int):
        """终止进程"""
        process = self.get_process(process_id)
        if not process:
            raise ValueError(f"Process {process_id} not found")

        self.change_process_state(process_id, ProcessState.TERMINATED)
        self._emit_event("process_terminated", {"process": process})

    def execute_process(self, process_id: int, time_slice: float):
        """执行进程指定的时间片"""
        process = self.get_process(process_id)
        if not process or (process.state != ProcessState.RUNNING and process.state != ProcessState.READY):
            return

        # 确保进程在运行状态
        if process.state != ProcessState.RUNNING:
            self.change_process_state(process_id, ProcessState.RUNNING)

        # 执行时间片
        execute_time = min(time_slice, process.remaining_time)
        process.remaining_time -= execute_time
        self.simulation_state.current_time += execute_time

        # 检查是否执行完成
        if process.remaining_time <= 0:
            self.change_process_state(process_id, ProcessState.TERMINATED)

    def get_processes_by_state(self, state: ProcessState) -> List[Process]:
        """获取指定状态的进程"""
        return [p for p in self.processes.values() if p.state == state]

    def reset(self):
        """重置进程管理器"""
        self.processes.clear()
        self.next_process_id = 1
        self.simulation_state = SimulationState()

# 全局进程管理器实例
process_manager = ProcessManager()
