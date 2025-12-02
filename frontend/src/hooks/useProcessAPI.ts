/**
 * 进程管理API Hooks
 */

import useSWR from 'swr';
import { api, handleApiError } from '@/lib/api';
import { Process, CreateProcessRequest, ProcessState } from '@/lib/types';

// 获取所有进程
export function useProcesses() {
  const { data, error, mutate, isLoading } = useSWR<Process[]>(
    '/api/process/',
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

// 创建进程 (使用Query参数)
export async function createProcess(request: CreateProcessRequest): Promise<Process> {
  try {
    const params = new URLSearchParams({
      name: request.name,
      burst_time: request.burst_time.toString(),
      priority: (request.priority || 0).toString(),
    });
    const response = await api.post(`/api/process/create?${params.toString()}`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 启动进程
export async function startProcess(processId: number): Promise<Process> {
  try {
    const response = await api.post(`/api/process/${processId}/start`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 暂停进程
export async function pauseProcess(processId: number): Promise<Process> {
  try {
    const response = await api.post(`/api/process/${processId}/pause`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 执行进程指定的时间片
export async function executeProcess(processId: number, timeSlice: number): Promise<Process> {
  try {
    const response = await api.post(`/api/process/${processId}/execute`, null, {
      params: { time_slice: timeSlice },
    });
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 阻塞进程
export async function blockProcess(processId: number): Promise<Process> {
  try {
    const response = await api.post(`/api/process/${processId}/block`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 唤醒进程
export async function wakeProcess(processId: number): Promise<Process> {
  try {
    const response = await api.post(`/api/process/${processId}/wake`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 终止进程
export async function terminateProcess(processId: number): Promise<{ message: string }> {
  try {
    const response = await api.delete(`/api/process/${processId}`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 重置所有进程
export async function resetProcesses(): Promise<{ message: string }> {
  try {
    const response = await api.post('/api/process/reset');
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 获取指定状态的进程
export function useProcessesByState(state: ProcessState) {
  const { data, error, isLoading } = useSWR<Process[]>(
    `/api/process/states/${state}`,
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
    processes: data || [],
    isLoading,
    error,
  };
}
