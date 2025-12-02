/**
 * 调度算法选择器组件
 */

'use client';

import { useEffect, useState } from 'react';
import { configureScheduler, startScheduling } from '@/hooks/useSchedulerAPI';
import { SchedulingAlgorithm, SchedulingResult } from '@/lib/types';

interface AlgorithmSelectorProps {
  selectedAlgorithm: SchedulingAlgorithm;
  onAlgorithmSelect: (algorithm: SchedulingAlgorithm) => void;
  timeQuantum: number;
  onTimeQuantumChange: (quantum: number) => void;
  onSchedulingComplete?: (result: SchedulingResult) => void;
}

const algorithms = [
  {
    type: 'fcfs' as SchedulingAlgorithm,
    name: '先来先服务 (FCFS)',
    description: '按照进程到达顺序进行调度',
    icon: '📋',
  },
  {
    type: 'rr' as SchedulingAlgorithm,
    name: '时间片轮转 (RR)',
    description: '每个进程轮流获得时间片',
    icon: '🔄',
  },
  {
    type: 'sjf' as SchedulingAlgorithm,
    name: '最短作业优先 (SJF)',
    description: '优先调度执行时间最短的进程',
    icon: '⚡',
  },
  {
    type: 'priority' as SchedulingAlgorithm,
    name: '优先级调度 (PRIORITY)',
    description: '根据进程优先级进行调度（数字越小优先级越高）',
    icon: '⭐',
  }
];

export function AlgorithmSelector({
  selectedAlgorithm,
  onAlgorithmSelect,
  timeQuantum,
  onTimeQuantumChange,
  onSchedulingComplete
}: AlgorithmSelectorProps) {
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleAlgorithmSelect = async (algorithm: SchedulingAlgorithm) => {
    setIsConfiguring(true);
    setMessage(null);

    try {
      await configureScheduler({
        algorithm,
        time_quantum: algorithm === 'rr' ? timeQuantum : undefined,
      });
      onAlgorithmSelect(algorithm);
      setMessage({ type: 'success', text: `${algorithms.find(a => a.type === algorithm)?.name}算法已配置` });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : '配置失败'
      });
    } finally {
      setIsConfiguring(false);
    }
  };

  const handleStartScheduling = async () => {
    setIsRunning(true);
    setMessage(null);

    try {
      const result = await startScheduling();
      onSchedulingComplete?.(result);
      setMessage({ type: 'success', text: '调度执行完成' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : '调度执行失败'
      });
    } finally {
      setIsRunning(false);
    }
  };

  useEffect(() => { 
    if (selectedAlgorithm === 'rr') {
      handleAlgorithmSelect('rr');
    }
  }, [timeQuantum]);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">调度算法选择</h3>
        <p className="text-sm text-gray-600 mt-1">选择CPU调度算法并配置参数</p>
      </div>

      <div className="space-y-4">
        {/* 算法选择 */}
        <div className="space-y-2">
          {algorithms.map((algorithm) => (
            <button
              key={algorithm.type}
              onClick={() => handleAlgorithmSelect(algorithm.type)}
              disabled={isConfiguring}
              className={`w-full p-4 rounded-lg border text-left transition-colors ${
                selectedAlgorithm === algorithm.type
                  ? 'border-blue-300 bg-blue-50'
                  : 'border-gray-200 bg-white hover:bg-gray-50'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <div className="flex items-start space-x-3">
                <span className="text-2xl">{algorithm.icon}</span>
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{algorithm.name}</div>
                  <div className="text-sm text-gray-600 mt-1">{algorithm.description}</div>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* 时间片配置（仅RR算法） */}
        {selectedAlgorithm === 'rr' && (
          <div>
            <label htmlFor="timeQuantum" className="block text-sm font-medium text-gray-700 mb-1">
              时间片长度 (秒)
            </label>
            <input
              type="number"
              id="timeQuantum"
              value={timeQuantum}
              onChange={(e) => onTimeQuantumChange(parseInt(e.target.value) || 1)}
              min="1"
              max="10"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        )}

        {/* 执行调度按钮 */}
        <button
          onClick={handleStartScheduling}
          disabled={isRunning}
          className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isRunning ? '执行中...' : '执行调度'}
        </button>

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

        {/* 当前选择状态 */}
        <div className="bg-blue-50 p-3 rounded-md">
          <div className="text-sm font-medium text-blue-900">
            当前算法: {algorithms.find(a => a.type === selectedAlgorithm)?.name}
            {selectedAlgorithm === 'rr' && ` (时间片: ${timeQuantum}s)`}
          </div>
        </div>
      </div>
    </div>
  );
}
