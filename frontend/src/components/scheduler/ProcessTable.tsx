/**
 * 进程表格组件 - 显示和管理调度进程
 */

'use client';

import { useState } from 'react';
import { useSchedulerProcesses, addSingleProcess, clearProcesses } from '@/hooks/useSchedulerAPI';

export function ProcessTable() {
  const { processes, isLoading, mutate } = useSchedulerProcesses();
  const [isAdding, setIsAdding] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [newProcess, setNewProcess] = useState({
    name: '',
    burst_time: 5,
    arrival_time: 0,
    priority: 0,
  });

  const handleAddProcess = async () => {
    if (!newProcess.name.trim()) {
      setMessage({ type: 'error', text: '请输入进程名称' });
      return;
    }

    if (newProcess.burst_time <= 0) {
      setMessage({ type: 'error', text: '执行时间必须大于0' });
      return;
    }

    setIsAdding(true);
    setMessage(null);

    try {
      await addSingleProcess(
        newProcess.name,
        newProcess.burst_time,
        newProcess.arrival_time,
        newProcess.priority
      );
      mutate();
      setMessage({ type: 'success', text: '进程添加成功' });
      // 重置表单
      setNewProcess({
        name: '',
        burst_time: 5,
        arrival_time: 0,
        priority: 0,
      });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : '添加进程失败'
      });
    } finally {
      setIsAdding(false);
    }
  };

  const handleClearProcesses = async () => {
    setIsClearing(true);
    setMessage(null);

    try {
      await clearProcesses();
      mutate();
      setMessage({ type: 'success', text: '已清空所有进程' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : '清空失败'
      });
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">进程管理</h3>
        <p className="text-sm text-gray-600 mt-1">添加和管理待调度的进程</p>
      </div>

      <div className="space-y-4">
        {/* 添加进程表单 */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="processName" className="block text-sm font-medium text-gray-700 mb-1">
              进程名称
            </label>
            <input
              type="text"
              id="processName"
              value={newProcess.name}
              onChange={(e) => setNewProcess(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              placeholder="P1"
            />
          </div>

          <div>
            <label htmlFor="burstTime" className="block text-sm font-medium text-gray-700 mb-1">
              执行时间
            </label>
            <input
              type="number"
              id="burstTime"
              value={newProcess.burst_time}
              onChange={(e) => setNewProcess(prev => ({ ...prev, burst_time: parseFloat(e.target.value) || 0 }))}
              min="0.1"
              step="0.1"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
          </div>

          <div>
            <label htmlFor="arrivalTime" className="block text-sm font-medium text-gray-700 mb-1">
              到达时间
            </label>
            <input
              type="number"
              id="arrivalTime"
              value={newProcess.arrival_time}
              onChange={(e) => setNewProcess(prev => ({ ...prev, arrival_time: parseFloat(e.target.value) || 0 }))}
              min="0"
              step="0.1"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
          </div>

          <div>
            <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
              优先级
            </label>
            <input
              type="number"
              id="priority"
              value={newProcess.priority}
              onChange={(e) => setNewProcess(prev => ({ ...prev, priority: parseInt(e.target.value) || 0 }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
          </div>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={handleAddProcess}
            disabled={isAdding}
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
          >
            {isAdding ? '添加中...' : '添加进程'}
          </button>

          <button
            onClick={handleClearProcesses}
            disabled={isClearing}
            className="bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
          >
            {isClearing ? '清空中...' : '清空'}
          </button>
        </div>

        {/* 进程列表 */}
        <div className="border rounded-md overflow-hidden">
          <div className="bg-gray-50 px-4 py-2 border-b">
            <h4 className="text-sm font-medium text-gray-900">进程列表 ({processes.length})</h4>
          </div>

          <div className="max-h-48 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 text-center text-gray-500">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-sm">加载中...</p>
              </div>
            ) : processes.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                <p className="text-sm">暂无进程，请先添加进程</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {processes.map((process) => (
                  <div key={process.id} className="px-4 py-3 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <span className="font-medium text-gray-900">{process.name}</span>
                        <span className="text-sm text-gray-600">ID: {process.id}</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        执行: {process.burst_time}s | 到达: {process.arrival_time}s | 优先级: {process.priority}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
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
      </div>
    </div>
  );
}
