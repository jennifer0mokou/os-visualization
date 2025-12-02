/**
 * IPC通信API Hooks
 */

import useSWR from 'swr';
import { api, handleApiError } from '@/lib/api';
import { IPCStatus, IPCMessage } from '@/lib/types';

// 获取IPC状态
export function useIPCStatus() {
  const { data, error, mutate, isLoading } = useSWR<IPCStatus>(
    '/api/ipc/status',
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

// 启动IPC模拟
export async function startIPCSimulation(): Promise<{
  message: string;
  producer_id: number;
  consumer_id: number;
}> {
  try {
    const response = await api.post('/api/ipc/start');
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 停止IPC模拟
export async function stopIPCSimulation(): Promise<{ message: string }> {
  try {
    const response = await api.post('/api/ipc/stop');
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 发送消息 (使用Query参数)
export async function sendMessage(
  content: string,
  sender: string = 'User'
): Promise<{ message: string; content: string }> {
  try {
    const params = new URLSearchParams({
      content,
      sender,
    });
    const response = await api.post(`/api/ipc/send?${params.toString()}`);
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 接收消息
export async function receiveMessage(): Promise<{
  message: string;
  data?: IPCMessage;
}> {
  try {
    const response = await api.get('/api/ipc/receive');
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// 重置IPC模拟器
export async function resetIPC(): Promise<{ message: string }> {
  try {
    const response = await api.post('/api/ipc/reset');
    return response.data;
  } catch (error) {
    throw handleApiError(error);
  }
}
