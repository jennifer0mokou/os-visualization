"""
信号量同步单元测试
"""

from src.core.semaphore_sync import semaphore_sync, SynchronizationProblem

class TestSemaphoreSync:
    """信号量同步测试类"""

    def setup_method(self):
        """测试前重置信号量同步模块"""
        semaphore_sync.reset()

    def test_create_semaphore(self):
        """测试创建信号量"""
        semaphore = semaphore_sync.create_semaphore("test_sem", 5)

        assert semaphore.name == "test_sem"
        assert semaphore.value == 5
        assert semaphore.waiting_queue == []

    def test_get_semaphore(self):
        """测试获取信号量"""
        semaphore_sync.create_semaphore("test_sem", 3)

        retrieved = semaphore_sync.get_semaphore("test_sem")
        assert retrieved is not None
        assert retrieved.name == "test_sem"
        assert retrieved.value == 3

        # 测试获取不存在的信号量
        assert semaphore_sync.get_semaphore("nonexistent") is None

    def test_semaphore_operations(self):
        """测试信号量 P/V 操作"""
        semaphore = semaphore_sync.create_semaphore("test_sem", 2)

        # 测试 P 操作（成功）
        success = semaphore_sync.semaphore_wait("test_sem", 1)
        assert success is True
        assert semaphore.value == 1

        # 再次 P 操作（成功）
        success = semaphore_sync.semaphore_wait("test_sem", 2)
        assert success is True
        assert semaphore.value == 0

        # 再次 P 操作（阻塞）
        success = semaphore_sync.semaphore_wait("test_sem", 3)
        assert success is False
        assert semaphore.value == -1
        assert semaphore.waiting_queue == [3]

        # 测试 V 操作（唤醒进程）
        woken_process = semaphore_sync.semaphore_signal("test_sem")
        assert semaphore.value == 0
        assert woken_process == 3
        assert semaphore.waiting_queue == []

    def test_setup_producer_consumer(self):
        """测试生产者-消费者问题设置"""
        semaphore_sync.setup_producer_consumer(buffer_size=3)

        empty = semaphore_sync.get_semaphore("empty")
        full = semaphore_sync.get_semaphore("full")
        mutex = semaphore_sync.get_semaphore("mutex")

        assert empty is not None and empty.value == 3  # 空缓冲区数
        assert full is not None and full.value == 0   # 满缓冲区数
        assert mutex is not None and mutex.value == 1  # 互斥信号量

        assert semaphore_sync.problem_type == SynchronizationProblem.PRODUCER_CONSUMER

    def test_producer_consumer_simulation(self):
        """测试生产者-消费者模拟"""
        semaphore_sync.setup_producer_consumer(buffer_size=2)

        # 生产者动作
        result = semaphore_sync.producer_action(1)
        assert result["success"] is True
        assert "produced_item" in result["actions"]

        # 再次生产
        result = semaphore_sync.producer_action(1)
        assert result["success"] is True

        # 缓冲区满，生产者阻塞
        result = semaphore_sync.producer_action(1)
        assert result["success"] is False
        assert "blocked_on_empty" in result["actions"]

        # 消费者动作
        result = semaphore_sync.consumer_action(2)
        assert result["success"] is True
        assert "consumed_item" in result["actions"]

        # 再次消费
        result = semaphore_sync.consumer_action(2)
        assert result["success"] is True

        # 缓冲区空，消费者阻塞
        result = semaphore_sync.consumer_action(2)
        assert result["success"] is False
        assert "blocked_on_full" in result["actions"]

    def test_setup_reader_writer(self):
        """测试读者-写者问题设置"""
        semaphore_sync.setup_reader_writer()

        read_mutex = semaphore_sync.get_semaphore("read_mutex")
        write_mutex = semaphore_sync.get_semaphore("write_mutex")
        read_count_mutex = semaphore_sync.get_semaphore("read_count_mutex")

        assert read_mutex is not None and read_mutex.value == 1
        assert write_mutex is not None and write_mutex.value == 1
        assert read_count_mutex is not None and read_count_mutex.value == 1

        assert semaphore_sync.problem_type == SynchronizationProblem.READER_WRITER
        assert semaphore_sync.reader_count == 0

    def test_reader_writer_simulation(self):
        """测试读者-写者模拟"""
        semaphore_sync.setup_reader_writer()

        # 第一个读者进入
        result = semaphore_sync.reader_enter(1)
        assert result["success"] is True
        assert "reading" in result["actions"]
        assert semaphore_sync.reader_count == 1

        # 第二个读者进入
        result = semaphore_sync.reader_enter(2)
        assert result["success"] is True
        assert semaphore_sync.reader_count == 2

        # 写者尝试进入（应该阻塞，因为有读者）
        result = semaphore_sync.writer_enter(3)
        assert result["success"] is False
        assert "blocked_on_write_mutex" in result["actions"]

        # 第一个读者退出
        result = semaphore_sync.reader_exit(1)
        assert result["success"] is True
        assert semaphore_sync.reader_count == 1

        # 第二个读者退出（最后一个读者）
        result = semaphore_sync.reader_exit(2)
        assert result["success"] is True
        assert semaphore_sync.reader_count == 0

        # 现在写者可以进入（在读者退出时，write_mutex被signal，写者被唤醒）
        # 由于我们的实现是同步的，写者需要再次尝试进入
        result = semaphore_sync.writer_enter(3)
        assert result["success"] is True
        assert "writing" in result["actions"]

    def test_setup_dining_philosophers(self):
        """测试哲学家就餐问题设置"""
        semaphore_sync.setup_dining_philosophers(num_philosophers=3)

        chopstick0 = semaphore_sync.get_semaphore("chopstick_0")
        chopstick1 = semaphore_sync.get_semaphore("chopstick_1")
        chopstick2 = semaphore_sync.get_semaphore("chopstick_2")

        assert chopstick0 is not None and chopstick0.value == 1
        assert chopstick1 is not None and chopstick1.value == 1
        assert chopstick2 is not None and chopstick2.value == 1

        assert semaphore_sync.problem_type == SynchronizationProblem.DINING_PHILOSOPHERS
        assert semaphore_sync.num_philosophers == 3

    def test_dining_philosophers_simulation(self):
        """测试哲学家就餐模拟"""
        semaphore_sync.setup_dining_philosophers(num_philosophers=3)

        # 哲学家0拿起筷子
        result = semaphore_sync.philosopher_take_chopsticks(0)
        assert result["success"] is True
        assert "eating_with_chopsticks_0_1" in result["actions"]

        # 哲学家1尝试拿起筷子（筷子1被占用，应该阻塞）
        result = semaphore_sync.philosopher_take_chopsticks(1)
        assert result["success"] is False
        assert "blocked_on_chopstick_1" in result["actions"]

        # 哲学家0放下筷子
        result = semaphore_sync.philosopher_put_chopsticks(0)
        assert result["success"] is True
        assert "put_down_chopsticks_0_1" in result["actions"]

        # 现在哲学家1可以拿起筷子（使用重试机制）
        result = semaphore_sync.philosopher_take_chopsticks_with_retry(1)
        assert result["success"] is True
        assert "eating_with_chopsticks_1_2" in result["actions"]

    def test_get_status(self):
        """测试获取状态"""
        semaphore_sync.setup_producer_consumer()
        semaphore_sync.create_semaphore("test_sem", 5)

        status = semaphore_sync.get_status()

        assert status["problem_type"] == "producer_consumer"
        assert "empty" in status["semaphores"]
        assert "full" in status["semaphores"]
        assert "mutex" in status["semaphores"]
        assert "test_sem" in status["semaphores"]
        assert status["is_running"] is False

    def test_reset(self):
        """测试重置功能"""
        semaphore_sync.setup_producer_consumer()
        semaphore_sync.create_semaphore("test_sem", 5)
        semaphore_sync.reader_count = 5

        semaphore_sync.reset()

        assert len(semaphore_sync.semaphores) == 0
        assert semaphore_sync.problem_type is None
        assert semaphore_sync.is_running is False
        assert semaphore_sync.reader_count == 0

    def test_invalid_operations(self):
        """测试无效操作"""
        # 对不存在的信号量进行操作
        success = semaphore_sync.semaphore_wait("nonexistent", 1)
        assert success is False

        woken = semaphore_sync.semaphore_signal("nonexistent")
        assert woken is None

        # 在未设置问题的情况下执行动作
        result = semaphore_sync.producer_action(1)
        assert result["success"] is False
