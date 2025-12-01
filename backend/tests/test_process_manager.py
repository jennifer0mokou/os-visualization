"""
进程管理器单元测试
"""

import pytest
from src.core.process_manager import process_manager
from src.models.schemas import ProcessState


class TestProcessManager:
    """进程管理器测试类"""

    def setup_method(self):
        """测试前重置进程管理器"""
        process_manager.reset()

    def test_create_process(self):
        """测试创建进程"""
        process = process_manager.create_process("TestProcess", 10.0, 1)

        assert process.id == 1
        assert process.name == "TestProcess"
        assert process.burst_time == 10.0
        assert process.remaining_time == 10.0
        assert process.priority == 1
        assert process.state == ProcessState.NEW

    def test_get_process(self):
        """测试获取进程"""
        process = process_manager.create_process("TestProcess", 10.0)

        retrieved = process_manager.get_process(process.id)
        assert retrieved == process

        # 测试获取不存在的进程
        assert process_manager.get_process(999) is None

    def test_get_all_processes(self):
        """测试获取所有进程"""
        process1 = process_manager.create_process("Process1", 5.0)
        process2 = process_manager.create_process("Process2", 8.0)

        all_processes = process_manager.get_all_processes()
        assert len(all_processes) == 2
        assert process1 in all_processes
        assert process2 in all_processes

    def test_change_process_state(self):
        """测试改变进程状态"""
        process = process_manager.create_process("TestProcess", 10.0)

        # NEW -> READY
        process_manager.change_process_state(process.id, ProcessState.READY)
        assert process.state == ProcessState.READY

        # READY -> RUNNING (应该设置开始时间)
        process_manager.change_process_state(process.id, ProcessState.RUNNING)
        assert process.state == ProcessState.RUNNING
        assert process.start_time == 0.0

        # RUNNING -> TERMINATED (应该设置完成时间和计算指标)
        process_manager.simulation_state.current_time = 10.0
        process_manager.change_process_state(process.id, ProcessState.TERMINATED)
        assert process.state == ProcessState.TERMINATED
        assert process.finish_time == 10.0
        assert process.turnaround_time == 10.0
        assert process.waiting_time == 0.0

    def test_start_process(self):
        """测试启动进程"""
        process = process_manager.create_process("TestProcess", 10.0)

        process_manager.start_process(process.id)
        assert process.state == ProcessState.READY

    def test_pause_process(self):
        """测试暂停进程"""
        process = process_manager.create_process("TestProcess", 10.0)
        process_manager.change_process_state(process.id, ProcessState.RUNNING)

        process_manager.pause_process(process.id)
        assert process.state == ProcessState.READY

    def test_block_process(self):
        """测试阻塞进程"""
        process = process_manager.create_process("TestProcess", 10.0)
        process_manager.change_process_state(process.id, ProcessState.RUNNING)

        process_manager.block_process(process.id)
        assert process.state == ProcessState.BLOCKED

    def test_wake_process(self):
        """测试唤醒进程"""
        process = process_manager.create_process("TestProcess", 10.0)
        process_manager.change_process_state(process.id, ProcessState.BLOCKED)

        process_manager.wake_process(process.id)
        assert process.state == ProcessState.READY

    def test_terminate_process(self):
        """测试终止进程"""
        process = process_manager.create_process("TestProcess", 10.0)
        process_manager.change_process_state(process.id, ProcessState.RUNNING)
        process_manager.simulation_state.current_time = 5.0

        process_manager.terminate_process(process.id)
        assert process.state == ProcessState.TERMINATED
        assert process.finish_time == 5.0

    def test_execute_process(self):
        """测试执行进程"""
        process = process_manager.create_process("TestProcess", 10.0)
        process_manager.change_process_state(process.id, ProcessState.RUNNING)

        # 执行5个时间单位
        process_manager.execute_process(process.id, 5.0)
        assert process.remaining_time == 5.0
        assert process_manager.simulation_state.current_time == 5.0

        # 再执行5个时间单位，应该完成
        process_manager.execute_process(process.id, 5.0)
        assert process.remaining_time == 0.0
        assert process.state == ProcessState.TERMINATED
        assert process_manager.simulation_state.current_time == 10.0

    def test_get_processes_by_state(self):
        """测试按状态获取进程"""
        process1 = process_manager.create_process("Process1", 5.0)
        process2 = process_manager.create_process("Process2", 8.0)

        process_manager.change_process_state(process1.id, ProcessState.READY)
        process_manager.change_process_state(process2.id, ProcessState.RUNNING)

        ready_processes = process_manager.get_processes_by_state(ProcessState.READY)
        running_processes = process_manager.get_processes_by_state(ProcessState.RUNNING)
        new_processes = process_manager.get_processes_by_state(ProcessState.NEW)

        assert len(ready_processes) == 1
        assert ready_processes[0] == process1
        assert len(running_processes) == 1
        assert running_processes[0] == process2
        assert len(new_processes) == 0

    def test_reset(self):
        """测试重置功能"""
        process_manager.create_process("TestProcess", 10.0)
        process_manager.simulation_state.current_time = 5.0

        process_manager.reset()

        assert len(process_manager.get_all_processes()) == 0
        assert process_manager.next_process_id == 1
        assert process_manager.simulation_state.current_time == 0.0

    def test_invalid_process_operations(self):
        """测试无效的进程操作"""
        with pytest.raises(ValueError, match="Process 999 not found"):
            process_manager.start_process(999)

        with pytest.raises(ValueError, match="Process 999 not found"):
            process_manager.change_process_state(999, ProcessState.READY)
