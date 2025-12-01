"""
CPU 调度器单元测试
"""

from src.core.cpu_scheduler import cpu_scheduler
from src.models.schemas import Process, SchedulingAlgorithm

class TestCPUScheduler:
    """CPU 调度器测试类"""

    def setup_method(self):
        """测试前重置调度器"""
        cpu_scheduler.reset()

    def test_add_process(self):
        """测试添加进程"""
        process = Process(id=1, name="P1", burst_time=10.0, remaining_time=10.0)
        cpu_scheduler.add_process(process)

        assert len(cpu_scheduler.processes) == 1
        assert cpu_scheduler.processes[0] == process

    def test_add_processes(self):
        """测试批量添加进程"""
        processes = [
            Process(id=1, name="P1", burst_time=5.0, remaining_time=5.0),
            Process(id=2, name="P2", burst_time=8.0, remaining_time=8.0),
        ]
        cpu_scheduler.add_processes(processes)

        assert len(cpu_scheduler.processes) == 2

    def test_set_algorithm(self):
        """测试设置调度算法"""
        cpu_scheduler.set_algorithm(SchedulingAlgorithm.RR, 3)
        assert cpu_scheduler.algorithm == SchedulingAlgorithm.RR
        assert cpu_scheduler.time_quantum == 3

    def test_fcfs_scheduling(self):
        """测试 FCFS 调度算法"""
        # 添加测试进程
        processes = [
            Process(id=1, name="P1", burst_time=8.0, remaining_time=8.0, arrival_time=0.0),
            Process(id=2, name="P2", burst_time=4.0, remaining_time=4.0, arrival_time=1.0),
            Process(id=3, name="P3", burst_time=9.0, remaining_time=9.0, arrival_time=2.0),
        ]
        cpu_scheduler.add_processes(processes)
        cpu_scheduler.set_algorithm(SchedulingAlgorithm.FCFS)

        result = cpu_scheduler.schedule()

        # 验证结果
        assert len(result.processes) == 3
        assert len(result.gantt_chart) == 3

        # 验证甘特图
        assert result.gantt_chart[0]["process_name"] == "P1"
        assert result.gantt_chart[0]["start_time"] == 0.0
        assert result.gantt_chart[0]["end_time"] == 8.0

        assert result.gantt_chart[1]["process_name"] == "P2"
        assert result.gantt_chart[1]["start_time"] == 8.0
        assert result.gantt_chart[1]["end_time"] == 12.0

        assert result.gantt_chart[2]["process_name"] == "P3"
        assert result.gantt_chart[2]["start_time"] == 12.0
        assert result.gantt_chart[2]["end_time"] == 21.0

        # 验证性能指标
        assert abs(result.average_waiting_time - 5.67) < 0.01  # 平均等待时间 ≈ 5.67
        assert abs(result.average_turnaround_time - 12.67) < 0.01  # 平均周转时间 ≈ 12.67

    def test_sjf_scheduling(self):
        """测试 SJF 调度算法"""
        processes = [
            Process(id=1, name="P1", burst_time=6.0, remaining_time=6.0, arrival_time=0.0),
            Process(id=2, name="P2", burst_time=8.0, remaining_time=8.0, arrival_time=0.0),
            Process(id=3, name="P3", burst_time=7.0, remaining_time=7.0, arrival_time=0.0),
            Process(id=4, name="P4", burst_time=3.0, remaining_time=3.0, arrival_time=0.0),
        ]
        cpu_scheduler.add_processes(processes)
        cpu_scheduler.set_algorithm(SchedulingAlgorithm.SJF)

        result = cpu_scheduler.schedule()

        # 验证执行顺序：P4(3) -> P1(6) -> P3(7) -> P2(8)
        assert len(result.gantt_chart) == 4
        assert result.gantt_chart[0]["process_name"] == "P4"
        assert result.gantt_chart[1]["process_name"] == "P1"
        assert result.gantt_chart[2]["process_name"] == "P3"
        assert result.gantt_chart[3]["process_name"] == "P2"

    def test_priority_scheduling(self):
        """测试优先级调度算法"""
        processes = [
            Process(id=1, name="P1", burst_time=10.0, remaining_time=10.0, arrival_time=0.0, priority=3),
            Process(id=2, name="P2", burst_time=1.0, remaining_time=1.0, arrival_time=0.0, priority=1),  # 最高优先级
            Process(id=3, name="P3", burst_time=2.0, remaining_time=2.0, arrival_time=0.0, priority=4),
            Process(id=4, name="P4", burst_time=1.0, remaining_time=1.0, arrival_time=0.0, priority=5),  # 最低优先级
        ]
        cpu_scheduler.add_processes(processes)
        cpu_scheduler.set_algorithm(SchedulingAlgorithm.PRIORITY)

        result = cpu_scheduler.schedule()

        # 验证执行顺序：P2(1) -> P1(3) -> P3(4) -> P4(5)
        assert len(result.gantt_chart) == 4
        assert result.gantt_chart[0]["process_name"] == "P2"
        assert result.gantt_chart[1]["process_name"] == "P1"
        assert result.gantt_chart[2]["process_name"] == "P3"
        assert result.gantt_chart[3]["process_name"] == "P4"

    def test_rr_scheduling(self):
        """测试时间片轮转调度算法"""
        processes = [
            Process(id=1, name="P1", burst_time=5.0, remaining_time=5.0, arrival_time=0.0),
            Process(id=2, name="P2", burst_time=3.0, remaining_time=3.0, arrival_time=0.0),
            Process(id=3, name="P3", burst_time=8.0, remaining_time=8.0, arrival_time=0.0),
        ]
        cpu_scheduler.add_processes(processes)
        cpu_scheduler.set_algorithm(SchedulingAlgorithm.RR, 2)  # 时间片为2

        result = cpu_scheduler.schedule()

        # 验证甘特图包含多个时间片
        assert len(result.gantt_chart) > 3  # 应该有多个调度片段

        # 验证所有进程都完成了
        assert len(result.processes) == 3
        for process in result.processes:
            assert process.state.value == "terminated"

    def test_empty_scheduler(self):
        """测试空调度器"""
        cpu_scheduler.set_algorithm(SchedulingAlgorithm.FCFS)

        result = cpu_scheduler.schedule()

        assert len(result.processes) == 0
        assert len(result.gantt_chart) == 0
        assert result.average_waiting_time == 0.0
        assert result.average_turnaround_time == 0.0

    def test_reset(self):
        """测试重置功能"""
        cpu_scheduler.add_process(Process(id=1, name="P1", burst_time=5.0, remaining_time=5.0))
        cpu_scheduler.set_algorithm(SchedulingAlgorithm.SJF, 3)

        cpu_scheduler.reset()

        assert len(cpu_scheduler.processes) == 0
        assert cpu_scheduler.algorithm == SchedulingAlgorithm.FCFS  # 默认值
        assert cpu_scheduler.time_quantum == 2  # 默认值
        assert cpu_scheduler.current_time == 0.0
        assert len(cpu_scheduler.gantt_chart) == 0

    def test_invalid_algorithm(self):
        """测试无效的调度算法"""
        cpu_scheduler.add_process(Process(id=1, name="P1", burst_time=5.0, remaining_time=5.0))

        # 这里我们不直接测试异常，因为枚举限制了无效值
        # 但我们可以验证默认算法工作正常
        result = cpu_scheduler.schedule()
        assert len(result.processes) == 1
