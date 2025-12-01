"""
API 集成测试
"""

import os
import pytest
from fastapi.testclient import TestClient

# 设置测试环境变量（必须在导入 app 之前设置）
os.environ["TESTING"] = "true"

from src.main import app

class TestProcessAPI:
    """进程管理 API 集成测试"""

    def test_create_process(self, client):
        """测试创建进程 API"""
        response = client.post(
            "/api/process/create",
            params={"name": "TestProcess", "burst_time": 10.0, "priority": 1}
        )

        assert response.status_code == 200
        data = response.json()
        assert data["id"] == 1
        assert data["name"] == "TestProcess"
        assert data["burst_time"] == 10.0
        assert data["priority"] == 1
        assert data["state"] == "new"

    def test_get_processes(self, client):
        """测试获取进程列表 API"""
        # 先创建一些进程
        client.post("/api/process/create", params={"name": "P1", "burst_time": 5.0})
        client.post("/api/process/create", params={"name": "P2", "burst_time": 8.0})

        response = client.get("/api/process/")

        assert response.status_code == 200
        data = response.json()
        assert len(data) == 2
        assert data[0]["name"] == "P1"
        assert data[1]["name"] == "P2"

    def test_process_state_transitions(self, client):
        """测试进程状态转换 API"""
        # 创建进程
        create_response = client.post(
            "/api/process/create",
            params={"name": "TestProcess", "burst_time": 10.0}
        )
        process_id = create_response.json()["id"]

        # 启动进程
        response = client.post(f"/api/process/{process_id}/start")
        assert response.status_code == 200
        assert response.json()["state"] == "ready"

        # 阻塞进程
        response = client.post(f"/api/process/{process_id}/block")
        assert response.status_code == 200
        assert response.json()["state"] == "blocked"

        # 唤醒进程
        response = client.post(f"/api/process/{process_id}/wake")
        assert response.status_code == 200
        assert response.json()["state"] == "ready"

        # 终止进程
        response = client.delete(f"/api/process/{process_id}")
        assert response.status_code == 200

    def test_get_processes_by_state(self, client):
        """测试按状态获取进程 API"""
        # 创建并启动进程
        create_response = client.post(
            "/api/process/create",
            params={"name": "ReadyProcess", "burst_time": 5.0}
        )
        ready_process_id = create_response.json()["id"]
        client.post(f"/api/process/{ready_process_id}/start")

        # 创建阻塞进程
        create_response = client.post(
            "/api/process/create",
            params={"name": "BlockedProcess", "burst_time": 8.0}
        )
        blocked_process_id = create_response.json()["id"]
        client.post(f"/api/process/{blocked_process_id}/start")
        client.post(f"/api/process/{blocked_process_id}/block")

        # 获取就绪进程
        response = client.get("/api/process/states/ready")
        assert response.status_code == 200
        ready_processes = response.json()
        assert len(ready_processes) == 1
        assert ready_processes[0]["id"] == ready_process_id

        # 获取阻塞进程
        response = client.get("/api/process/states/blocked")
        assert response.status_code == 200
        blocked_processes = response.json()
        assert len(blocked_processes) == 1
        assert blocked_processes[0]["id"] == blocked_process_id

    def test_reset_processes(self, client):
        """测试重置进程 API"""
        client.post("/api/process/create", params={"name": "TestProcess", "burst_time": 5.0})

        response = client.post("/api/process/reset")
        assert response.status_code == 200

        # 验证进程已被清空
        response = client.get("/api/process/")
        assert response.status_code == 200
        assert len(response.json()) == 0

class TestSchedulerAPI:
    """CPU 调度 API 集成测试"""

    def test_configure_scheduler(self, client):
        """测试配置调度器 API"""
        config_data = {
            "algorithm": "rr",
            "time_quantum": 3
        }

        response = client.post("/api/scheduler/config", json=config_data)
        assert response.status_code == 200
        data = response.json()
        assert "调度算法已设置为 rr" in data["message"]
        assert data["time_quantum"] == 3

    def test_add_single_process(self, client):
        """测试添加单个进程 API"""
        process_data = {
            "name": "P1",
            "burst_time": 8.0,
            "arrival_time": 0.0,
            "priority": 2
        }

        response = client.post("/api/scheduler/process", params=process_data)
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == 1
        assert data["name"] == "P1"
        assert data["burst_time"] == 8.0

    def test_add_multiple_processes(self, client):
        """测试批量添加进程 API"""
        processes_data = [
            {"name": "P1", "burst_time": 5.0, "arrival_time": 0.0},
            {"name": "P2", "burst_time": 8.0, "arrival_time": 1.0},
            {"name": "P3", "burst_time": 3.0, "arrival_time": 2.0}
        ]

        response = client.post("/api/scheduler/processes", json=processes_data)
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 3

    def test_scheduling(self, client):
        """测试调度执行 API"""
        # 配置调度算法
        client.post("/api/scheduler/config", json={"algorithm": "fcfs"})

        # 添加进程
        processes_data = [
            {"name": "P1", "burst_time": 8.0, "arrival_time": 0.0},
            {"name": "P2", "burst_time": 4.0, "arrival_time": 1.0}
        ]
        client.post("/api/scheduler/processes", json=processes_data)

        # 执行调度
        response = client.post("/api/scheduler/schedule")
        assert response.status_code == 200
        data = response.json()

        # 验证调度结果
        assert len(data["processes"]) == 2
        assert len(data["gantt_chart"]) == 2
        assert data["average_waiting_time"] > 0
        assert data["average_turnaround_time"] > 0

        # 验证甘特图
        gantt = data["gantt_chart"]
        assert gantt[0]["process_name"] == "P1"
        assert gantt[0]["start_time"] == 0.0
        assert gantt[0]["end_time"] == 8.0

    def test_get_scheduler_processes(self, client):
        """测试获取调度器进程列表 API"""
        client.post("/api/scheduler/process", params={"name": "P1", "burst_time": 5.0})

        response = client.get("/api/scheduler/processes")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 1
        assert data[0]["name"] == "P1"

    def test_clear_processes(self, client):
        """测试清空调度器进程 API"""
        client.post("/api/scheduler/process", params={"name": "P1", "burst_time": 5.0})

        response = client.delete("/api/scheduler/processes")
        assert response.status_code == 200

        # 验证进程已被清空
        response = client.get("/api/scheduler/processes")
        assert response.status_code == 200
        assert len(response.json()) == 0

    def test_get_algorithms(self, client):
        """测试获取可用算法 API"""
        response = client.get("/api/scheduler/algorithms")
        assert response.status_code == 200
        data = response.json()

        algorithms = data["algorithms"]
        assert len(algorithms) == 4

        # 验证算法列表
        algorithm_names = [alg["value"] for alg in algorithms]
        assert "fcfs" in algorithm_names
        assert "sjf" in algorithm_names
        assert "rr" in algorithm_names
        assert "priority" in algorithm_names

class TestSemaphoreAPI:
    """信号量同步 API 集成测试"""

    def test_setup_producer_consumer(self, client):
        """测试设置生产者-消费者问题 API"""
        response = client.post("/api/semaphore/setup/producer_consumer")
        assert response.status_code == 200
        data = response.json()
        assert "producer_consumer" in data["problem_type"]

    def test_setup_reader_writer(self, client):
        """测试设置读者-写者问题 API"""
        response = client.post("/api/semaphore/setup/reader_writer")
        assert response.status_code == 200
        data = response.json()
        assert "reader_writer" in data["problem_type"]

    def test_setup_dining_philosophers(self, client):
        """测试设置哲学家就餐问题 API"""
        response = client.post("/api/semaphore/setup/dining_philosophers")
        assert response.status_code == 200
        data = response.json()
        assert "dining_philosophers" in data["problem_type"]

    def test_producer_consumer_actions(self, client):
        """测试生产者-消费者动作 API"""
        client.post("/api/semaphore/setup/producer_consumer")

        # 生产者动作
        response = client.post("/api/semaphore/producer/1")
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert "produced_item" in data["actions"]

        # 消费者动作
        response = client.post("/api/semaphore/consumer/2")
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert "consumed_item" in data["actions"]

    def test_reader_writer_actions(self, client):
        """测试读者-写者动作 API"""
        client.post("/api/semaphore/setup/reader_writer")

        # 读者进入
        response = client.post("/api/semaphore/reader/1/enter")
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert "reading" in data["actions"]

        # 读者退出
        response = client.post("/api/semaphore/reader/1/exit")
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True

        # 写者进入
        response = client.post("/api/semaphore/writer/2/enter")
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert "writing" in data["actions"]

    def test_philosopher_actions(self, client):
        """测试哲学家动作 API"""
        client.post("/api/semaphore/setup/dining_philosophers")

        # 哲学家拿起筷子
        response = client.post("/api/semaphore/philosopher/0/take")
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert "eating_with_chopsticks" in data["actions"][0]

        # 哲学家放下筷子
        response = client.post("/api/semaphore/philosopher/0/put")
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True

    def test_get_semaphore_status(self, client):
        """测试获取信号量状态 API"""
        client.post("/api/semaphore/setup/producer_consumer")

        response = client.get("/api/semaphore/status")
        assert response.status_code == 200
        data = response.json()

        assert data["problem_type"] == "producer_consumer"
        assert "empty" in data["semaphores"]
        assert "full" in data["semaphores"]
        assert "mutex" in data["semaphores"]

    def test_reset_semaphore(self, client):
        """测试重置信号量 API"""
        client.post("/api/semaphore/setup/producer_consumer")

        response = client.post("/api/semaphore/reset")
        assert response.status_code == 200

        # 验证已重置
        response = client.get("/api/semaphore/status")
        assert response.status_code == 200
        data = response.json()
        assert data["problem_type"] is None

class TestIPCAPI:
    """IPC 通信 API 集成测试"""

    def test_start_ipc_simulation(self, client):
        """测试启动 IPC 模拟 API"""
        response = client.post("/api/ipc/start")
        assert response.status_code == 200
        data = response.json()
        assert "producer_id" in data
        assert "consumer_id" in data

        # 立即停止模拟，避免后台任务无限运行
        client.post("/api/ipc/stop")

    def test_ipc_send_receive(self, client):
        """测试 IPC 发送接收消息 API"""
        # 发送消息
        response = client.post(
            "/api/ipc/send",
            params={"content": "Test Message", "sender": "TestSender"}
        )
        assert response.status_code == 200

        # 接收消息
        response = client.get("/api/ipc/receive")
        assert response.status_code == 200
        data = response.json()
        assert "data" in data or "message" in data

    def test_get_ipc_status(self, client):
        """测试获取 IPC 状态 API"""
        response = client.get("/api/ipc/status")
        assert response.status_code == 200
        data = response.json()
        assert "size" in data
        assert "max_size" in data
        assert "is_full" in data
        assert "is_empty" in data

    def test_stop_ipc_simulation(self, client):
        """测试停止 IPC 模拟 API"""
        response = client.post("/api/ipc/stop")
        assert response.status_code == 200

    def test_reset_ipc(self, client):
        """测试重置 IPC API"""
        response = client.post("/api/ipc/reset")
        assert response.status_code == 200

@pytest.fixture
def client():
    """测试客户端 fixture，每个测试前重置所有状态"""
    # 重置所有全局状态
    from src.core.process_manager import process_manager
    from src.core.cpu_scheduler import cpu_scheduler
    from src.core.semaphore_sync import semaphore_sync
    from src.core.ipc_simulator import ipc_simulator

    process_manager.reset()
    cpu_scheduler.reset()
    semaphore_sync.reset()
    ipc_simulator.reset()

    return TestClient(app)
