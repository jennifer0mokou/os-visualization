/**
 * 信号量同步API Hooks
 */

import useSWR from 'swr';
import { api, handleApiError } from '@/lib/api';
import { SynchronizationProblem, SemaphoreStatus } from '@/lib/types';

// 获取信号量状态
export function useSemaphoreStatus() {
  const { data, error, mutate, isLoading } = useSWR<SemaphoreStatus>(
    '/api/semaphore/status',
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
    status: data,
    isLoading,
    error,
    mutate,
  };
}

// 设置同步问题 (使用Query参数)
export async function setupSynchronizationProblem(
  problemType: SynchronizationProblem,
  bufferSize: number = 5,
  numPhilosophers: number = 5
): Promise<{ message: string; problem_type: string }> {
  try {
    const params = new URLSearchParams({
      buffer_size: bufferSize.toString(),
      num_philosophers: numPhilosophers.toString(),
    });
    const response = await api.post(
      `/api/semaphore/setup/${problemType}?${params.toString()}`
    );
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 生产者动作
export async function producerAction(processId: number): Promise<{
  success: boolean;
  actions: string[];
}> {
  try {
    const response = await api.post(`/api/semaphore/producer/${processId}`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 消费者动作
export async function consumerAction(processId: number): Promise<{
  success: boolean;
  actions: string[];
}> {
  try {
    const response = await api.post(`/api/semaphore/consumer/${processId}`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 读者进入
export async function readerEnter(processId: number): Promise<{
  success: boolean;
  actions: string[];
}> {
  try {
    const response = await api.post(`/api/semaphore/reader/${processId}/enter`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 读者退出
export async function readerExit(processId: number): Promise<{
  success: boolean;
  actions: string[];
}> {
  try {
    const response = await api.post(`/api/semaphore/reader/${processId}/exit`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 写者进入
export async function writerEnter(processId: number): Promise<{
  success: boolean;
  actions: string[];
}> {
  try {
    const response = await api.post(`/api/semaphore/writer/${processId}/enter`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 写者退出
export async function writerExit(processId: number): Promise<{
  success: boolean;
  actions: string[];
}> {
  try {
    const response = await api.post(`/api/semaphore/writer/${processId}/exit`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 哲学家拿起筷子
export async function philosopherTakeChopsticks(philosopherId: number): Promise<{
  success: boolean;
  actions: string[];
}> {
  try {
    const response = await api.post(`/api/semaphore/philosopher/${philosopherId}/take`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 哲学家放下筷子
export async function philosopherPutChopsticks(philosopherId: number): Promise<{
  success: boolean;
  actions: string[];
}> {
  try {
    const response = await api.post(`/api/semaphore/philosopher/${philosopherId}/put`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 重置信号量同步模块
export async function resetSemaphore(): Promise<{ message: string }> {
  try {
    const response = await api.post('/api/semaphore/reset');
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}
