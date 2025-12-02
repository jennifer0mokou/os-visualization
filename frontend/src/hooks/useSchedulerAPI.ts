/**
 * CPU调度器API Hooks
 */

import useSWR from 'swr';
import { api, handleApiError } from '@/lib/api';
import { Process, SchedulingAlgorithm, SchedulingResult, SchedulingConfig } from '@/lib/types';

// 获取进程列表
export function useSchedulerProcesses() {
  const { data, error, mutate, isLoading } = useSWR<Process[]>(
    '/api/scheduler/processes',
    async (url) => {
      try {
        const response = await api.get(url);
        return response.data;
      } catch (error) {
        throw handleApiError(error);
      }
    },
    {
      refreshInterval: 1000, // 每秒刷新一次
    }
  );

  return {
    processes: data || [],
    isLoading,
    error,
    mutate,
  };
}

// 获取可用算法
export function useAvailableAlgorithms() {
  const { data, error, isLoading } = useSWR<{
    algorithms: Array<{
      name: string;
      value: string;
      description: string;
    }>;
  }>(
    '/api/scheduler/algorithms',
    async (url: string) => {
      try {
        const response = await api.get(url);
        return response.data;
      } catch (error) {
        throw handleApiError(error);
      }
    }
  );

  return {
    algorithms: data?.algorithms || [],
    isLoading,
    error,
  };
}

// 批量添加进程
export async function addProcesses(processes: Array<{
  id?: number;
  name: string;
  burst_time: number;
  priority?: number;
  arrival_time?: number;
}>): Promise<Process[]> {
  try {
    const response = await api.post('/api/scheduler/processes', processes);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 添加单个进程 (使用Query参数)
export async function addSingleProcess(
  name: string,
  burstTime: number,
  arrivalTime: number = 0.0,
  priority: number = 0
): Promise<Process> {
  try {
    const params = new URLSearchParams({
      name,
      burst_time: burstTime.toString(),
      arrival_time: arrivalTime.toString(),
      priority: priority.toString(),
    });
    const response = await api.post(`/api/scheduler/process?${params.toString()}`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 配置调度算法
export async function configureScheduler(config: SchedulingConfig): Promise<{
  message: string;
  time_quantum: number;
}> {
  try {
    const response = await api.post('/api/scheduler/config', config);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 执行调度
export async function startScheduling(): Promise<SchedulingResult> {
  try {
    const response = await api.post('/api/scheduler/schedule');
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 清空进程列表
export async function clearProcesses(): Promise<{ message: string }> {
  try {
    const response = await api.delete('/api/scheduler/processes');
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}
