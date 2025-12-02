/**
 * 前端类型定义 - 与后端API对应
 */

// 进程状态枚举
export type ProcessState = 'new' | 'ready' | 'running' | 'blocked' | 'terminated';

// 进程模型
export interface Process {
  id: number;
  name: string;
  state: ProcessState;
  priority: number;
  arrival_time: number;
  burst_time: number;
  remaining_time: number;
  start_time?: number;
  finish_time?: number;
  waiting_time: number;
  turnaround_time: number;
}

// IPC消息模型
export interface IPCMessage {
  id: string;
  content: any;
  sender: string;
  receiver: string;
  timestamp: number;
}

// 信号量模型
export interface Semaphore {
  name: string;
  value: number;
  waiting_queue: number[];
}

// 调度算法枚举
export type SchedulingAlgorithm = 'fcfs' | 'rr' | 'sjf' | 'priority';

// 调度配置
export interface SchedulingConfig {
  algorithm: SchedulingAlgorithm;
  time_quantum?: number;
}

// 调度结果
export interface SchedulingResult {
  processes: Process[];
  gantt_chart: Array<{
    process_id: number;
    start_time: number;
    end_time: number;
    process_name: string;
  }>;
  average_waiting_time: number;
  average_turnaround_time: number;
}

// 同步问题类型枚举
export type SynchronizationProblem = 'producer_consumer' | 'reader_writer' | 'dining_philosophers';

// 模拟状态枚举
export type SimulationStatus = 'stopped' | 'running' | 'paused';

// 模拟状态
export interface SimulationState {
  status: SimulationStatus;
  current_time: number;
  step_count: number;
}

// API响应基础类型
export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  error?: string;
}

// 信号量状态响应
export interface SemaphoreStatus {
  problem_type?: SynchronizationProblem;
  semaphores: Record<string, Semaphore>;
  is_running: boolean;
  reader_count?: number;
}

// IPC状态响应
export interface IPCStatus {
  queue_size: number;
  max_size: number;
  messages: IPCMessage[];
  producer_id?: number;
  consumer_id?: number;
  is_running: boolean;
}

// 进程创建请求
export interface CreateProcessRequest {
  name: string;
  burst_time: number;
  priority?: number;
}

// 调度进程数据
export interface SchedulerProcess {
  id?: number;
  name: string;
  burst_time: number;
  arrival_time?: number;
  priority?: number;
}

// 批量添加进程请求
export interface AddProcessesRequest {
  processes: SchedulerProcess[];
}

// 信号量动作响应
export interface SemaphoreActionResponse {
  success: boolean;
  actions: string[];
  message?: string;
}
