/**
 * IPC控制面板组件
 */

'use client';

import { useState } from 'react';
import { useIPCStatus, startIPCSimulation, stopIPCSimulation, resetIPC } from '@/hooks/useIPCAPI';
import { ControlPanel } from '../common/ControlPanel';

interface IPCControlPanelProps {
  isRunning: boolean;
  onRunningChange: () => void;
}

export function IPCControlPanel({ isRunning, onRunningChange }: IPCControlPanelProps) {
  const { status, isLoading, mutate } = useIPCStatus();
  const [isOperating, setIsOperating] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleStart = async () => {
    setIsOperating(true);
    setMessage(null);
    try {
      await startIPCSimulation();
      mutate(); // 刷新状态
      onRunningChange();
      setMessage({ type: 'success', text: 'IPC模拟已启动' });
    } catch (error) {
      console.error('Start IPC simulation failed:', error);
      setMessage({ type: 'error', text: error instanceof Error ? error.message : '启动失败' });
    } finally {
      setIsOperating(false);
    }
  };

  const handleStop = async () => {
    setIsOperating(true);
    setMessage(null);
    try {
      await stopIPCSimulation();
      mutate(); // 刷新状态
      onRunningChange();
      setMessage({ type: 'success', text: 'IPC模拟已停止' });
    } catch (error) {
      console.error('Stop IPC simulation failed:', error);
      setMessage({ type: 'error', text: error instanceof Error ? error.message : '停止失败' });
    } finally {
      setIsOperating(false);
    }
  };

  const handleReset = async () => {
    setIsOperating(true);
    setMessage(null);
    try {
      await resetIPC();
      mutate(); // 刷新状态
      onRunningChange();
      setMessage({ type: 'success', text: 'IPC模块已重置' });
    } catch (error) {
      console.error('Reset IPC failed:', error);
      setMessage({ type: 'error', text: error instanceof Error ? error.message : '重置失败' });
    } finally {
      setIsOperating(false);
    }
  };

  return (
    <ControlPanel
      title="IPC控制"
      description="启动和控制IPC模拟"
    >
      <div className="space-y-4">
        {/* 状态信息 */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-900 mb-2">当前状态</h4>
          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-sm text-gray-500">加载中...</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">运行状态:</span>
                <span className={`ml-2 font-medium ${isRunning ? 'text-green-600' : 'text-red-600'}`}>
                  {isRunning ? '运行中' : '已停止'}
                </span>
              </div>
              <div>
                <span className="text-gray-600">队列大小:</span>
                <span className="ml-2 font-medium text-blue-600">
                  {status?.queue_size ?? 0}
                </span>
              </div>
              <div>
                <span className="text-gray-600">生产者ID:</span>
                <span className="ml-2 font-medium text-purple-600">
                  {status?.producer_id ?? '无'}
                </span>
              </div>
              <div>
                <span className="text-gray-600">消费者ID:</span>
                <span className="ml-2 font-medium text-purple-600">
                  {status?.consumer_id ?? '无'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* 控制按钮 */}
        <div className="space-y-2">
          {!isRunning ? (
            <button
              onClick={handleStart}
              disabled={isOperating}
              className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isOperating ? '启动中...' : '启动模拟'}
            </button>
          ) : (
            <button
              onClick={handleStop}
              disabled={isOperating}
              className="w-full bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isOperating ? '停止中...' : '停止模拟'}
            </button>
          )}

          <button
            onClick={handleReset}
            disabled={isOperating}
            className="w-full bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isOperating ? '重置中...' : '重置'}
          </button>
        </div>

        {/* 消息显示 */}
        {message && (
          <div className={`p-3 rounded-md text-sm ${
            message.type === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message.text}
          </div>
        )}

        {/* 说明 */}
        <div className="text-xs text-gray-600 bg-blue-50 p-3 rounded-md">
          <p className="font-medium mb-1">IPC机制说明：</p>
          <p>• 生产者进程持续产生数据</p>
          <p>• 消费者进程持续消费数据</p>
          <p>• 通过消息队列实现进程间通信</p>
        </div>
      </div>
    </ControlPanel>
  );
}
