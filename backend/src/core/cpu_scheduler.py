"""
CPU 调度算法实现
"""

from typing import List, Dict, Any
from ..models.schemas import Process, SchedulingAlgorithm, SchedulingResult, ProcessState

class CPUScheduler:
    """CPU 调度器"""

    def __init__(self):
        self.processes: List[Process] = []
        self.algorithm: SchedulingAlgorithm = SchedulingAlgorithm.FCFS
        self.time_quantum: int = 2
        self.current_time: float = 0.0
        self.gantt_chart: List[Dict[str, Any]] = []
        self.completed_processes: List[Process] = []

    def add_process(self, process: Process):
        """添加进程"""
        self.processes.append(process)

    def add_processes(self, processes: List[Process]):
        """批量添加进程"""
        self.processes.extend(processes)

    def set_algorithm(self, algorithm: SchedulingAlgorithm, time_quantum: int = 2):
        """设置调度算法"""
        self.algorithm = algorithm
        self.time_quantum = time_quantum

    def _fcfs_schedule(self) -> SchedulingResult:
        """先来先服务调度"""
        # 按到达时间排序
        sorted_processes = sorted(self.processes, key=lambda p: p.arrival_time)
        self.current_time = 0.0
        self.gantt_chart = []
        self.completed_processes = []

        for process in sorted_processes:
            # 等待进程到达
            if self.current_time < process.arrival_time:
                self.current_time = process.arrival_time

            # 执行进程
            process.start_time = self.current_time
            process.finish_time = self.current_time + process.burst_time
            process.turnaround_time = process.finish_time - process.arrival_time
            process.waiting_time = process.turnaround_time - process.burst_time

            # 添加到甘特图
            self.gantt_chart.append({
                "process_id": process.id,
                "process_name": process.name,
                "start_time": process.start_time,
                "end_time": process.finish_time,
                "duration": process.burst_time
            })

            self.current_time = process.finish_time
            self.completed_processes.append(process)

        return self._calculate_result()

    def _sjf_schedule(self) -> SchedulingResult:
        """最短作业优先调度"""
        self.current_time = 0.0
        self.gantt_chart = []
        self.completed_processes = []

        remaining_processes = self.processes.copy()
        ready_queue = []

        while remaining_processes or ready_queue:
            # 将到达的进程加入就绪队列
            arrived_processes = [p for p in remaining_processes if p.arrival_time <= self.current_time]
            ready_queue.extend(arrived_processes)
            for p in arrived_processes:
                remaining_processes.remove(p)

            if not ready_queue:
                # 没有就绪进程，时间前进到下一个进程到达
                if remaining_processes:
                    self.current_time = min(p.arrival_time for p in remaining_processes)
                continue

            # 选择最短作业
            ready_queue.sort(key=lambda p: p.burst_time)
            current_process = ready_queue.pop(0)

            # 执行进程
            if current_process.start_time is None:
                current_process.start_time = self.current_time

            execution_time = current_process.burst_time
            finish_time = self.current_time + execution_time

            current_process.finish_time = finish_time
            current_process.turnaround_time = finish_time - current_process.arrival_time
            current_process.waiting_time = current_process.turnaround_time - current_process.burst_time

            # 添加到甘特图
            self.gantt_chart.append({
                "process_id": current_process.id,
                "process_name": current_process.name,
                "start_time": self.current_time,
                "end_time": finish_time,
                "duration": execution_time
            })

            self.current_time = finish_time
            self.completed_processes.append(current_process)

        return self._calculate_result()

    def _priority_schedule(self) -> SchedulingResult:
        """优先级调度（数字越小优先级越高）"""
        self.current_time = 0.0
        self.gantt_chart = []
        self.completed_processes = []

        remaining_processes = self.processes.copy()
        ready_queue = []

        while remaining_processes or ready_queue:
            # 将到达的进程加入就绪队列
            arrived_processes = [p for p in remaining_processes if p.arrival_time <= self.current_time]
            ready_queue.extend(arrived_processes)
            for p in arrived_processes:
                remaining_processes.remove(p)

            if not ready_queue:
                if remaining_processes:
                    self.current_time = min(p.arrival_time for p in remaining_processes)
                continue

            # 选择最高优先级（数字最小）的进程
            ready_queue.sort(key=lambda p: p.priority)
            current_process = ready_queue.pop(0)

            # 执行进程
            if current_process.start_time is None:
                current_process.start_time = self.current_time

            execution_time = current_process.burst_time
            finish_time = self.current_time + execution_time

            current_process.finish_time = finish_time
            current_process.turnaround_time = finish_time - current_process.arrival_time
            current_process.waiting_time = current_process.turnaround_time - current_process.burst_time

            # 添加到甘特图
            self.gantt_chart.append({
                "process_id": current_process.id,
                "process_name": current_process.name,
                "start_time": self.current_time,
                "end_time": finish_time,
                "duration": execution_time
            })

            self.current_time = finish_time
            self.completed_processes.append(current_process)

        return self._calculate_result()

    def _rr_schedule(self) -> SchedulingResult:
        """时间片轮转调度"""
        self.current_time = 0.0
        self.gantt_chart = []
        self.completed_processes = []

        remaining_processes = [p.model_copy() for p in self.processes]  # 复制进程列表
        ready_queue = []

        while remaining_processes or ready_queue:
            # 将到达的进程加入就绪队列
            arrived_processes = [p for p in remaining_processes if p.arrival_time <= self.current_time]
            ready_queue.extend(arrived_processes)
            for p in arrived_processes:
                remaining_processes.remove(p)

            if not ready_queue:
                if remaining_processes:
                    self.current_time = min(p.arrival_time for p in remaining_processes)
                continue

            # 从就绪队列头取进程
            current_process = ready_queue.pop(0)

            # 设置开始时间
            if current_process.start_time is None:
                current_process.start_time = self.current_time

            # 计算执行时间（时间片或剩余时间）
            execution_time = min(self.time_quantum, current_process.remaining_time)
            finish_time = self.current_time + execution_time

            # 添加到甘特图
            self.gantt_chart.append({
                "process_id": current_process.id,
                "process_name": current_process.name,
                "start_time": self.current_time,
                "end_time": finish_time,
                "duration": execution_time
            })

            # 更新进程状态
            current_process.remaining_time -= execution_time
            self.current_time = finish_time

            # 检查进程是否完成
            if current_process.remaining_time <= 0:
                current_process.finish_time = finish_time
                current_process.turnaround_time = finish_time - current_process.arrival_time
                current_process.waiting_time = current_process.turnaround_time - current_process.burst_time
                current_process.state = ProcessState.TERMINATED  # 设置为终止状态
                self.completed_processes.append(current_process)
            else:
                # 进程未完成，重新加入队列
                ready_queue.append(current_process)

        return self._calculate_result()

    def _calculate_result(self) -> SchedulingResult:
        """计算调度结果"""
        if not self.completed_processes:
            return SchedulingResult(
                processes=[],
                gantt_chart=[],
                average_waiting_time=0.0,
                average_turnaround_time=0.0
            )

        total_waiting_time = sum(p.waiting_time for p in self.completed_processes)
        total_turnaround_time = sum(p.turnaround_time for p in self.completed_processes)

        return SchedulingResult(
            processes=self.completed_processes,
            gantt_chart=self.gantt_chart,
            average_waiting_time=total_waiting_time / len(self.completed_processes),
            average_turnaround_time=total_turnaround_time / len(self.completed_processes)
        )

    def schedule(self) -> SchedulingResult:
        """执行调度"""
        if self.algorithm == SchedulingAlgorithm.FCFS:
            return self._fcfs_schedule()
        elif self.algorithm == SchedulingAlgorithm.SJF:
            return self._sjf_schedule()
        elif self.algorithm == SchedulingAlgorithm.PRIORITY:
            return self._priority_schedule()
        elif self.algorithm == SchedulingAlgorithm.RR:
            return self._rr_schedule()
        else:
            raise ValueError(f"Unsupported scheduling algorithm: {self.algorithm}")

    def reset(self):
        """重置调度器"""
        self.processes.clear()
        self.algorithm = SchedulingAlgorithm.FCFS
        self.time_quantum = 2
        self.current_time = 0.0
        self.gantt_chart.clear()
        self.completed_processes.clear()

# 全局CPU调度器实例
cpu_scheduler = CPUScheduler()
