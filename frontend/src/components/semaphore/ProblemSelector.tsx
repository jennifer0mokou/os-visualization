/**
 * 同步问题选择器组件
 */

'use client';

import { useState } from 'react';
import { setupSynchronizationProblem, resetSemaphore } from '@/hooks/useSemaphoreAPI';
import { SynchronizationProblem } from '@/lib/types';

interface ProblemSelectorProps {
  selectedProblem: SynchronizationProblem | null;
  onProblemSelect: (problem: SynchronizationProblem | null) => void;
}

const problems = [
  {
    type: 'producer_consumer' as SynchronizationProblem,
    name: '生产者-消费者问题',
    description: '缓冲区大小可配置的生产者-消费者同步',
    icon: '🏭',
  },
  {
    type: 'reader_writer' as SynchronizationProblem,
    name: '读者-写者问题',
    description: '允许多个读者同时访问，写者互斥访问',
    icon: '📖',
  },
  {
    type: 'dining_philosophers' as SynchronizationProblem,
    name: '哲学家就餐问题',
    description: '五个哲学家争夺五根筷子的经典死锁问题',
    icon: '🍽️',
  },
];

export function ProblemSelector({ selectedProblem, onProblemSelect }: ProblemSelectorProps) {
  const [isSettingUp, setIsSettingUp] = useState(false);
  const [bufferSize, setBufferSize] = useState(5);
  const [numPhilosophers, setNumPhilosophers] = useState(5);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleProblemSelect = async (problem: SynchronizationProblem) => {
    setIsSettingUp(true);
    setMessage(null);

    try {
      await setupSynchronizationProblem(
        problem,
        bufferSize,
        numPhilosophers
      );
      onProblemSelect(problem);
      setMessage({ type: 'success', text: `${problems.find(p => p.type === problem)?.name}设置成功` });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : '设置失败'
      });
    } finally {
      setIsSettingUp(false);
    }
  };

  const handleReset = async () => {
    setIsSettingUp(true);
    try {
      await resetSemaphore();
      onProblemSelect(null);
      setMessage({ type: 'success', text: '已重置同步模块' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : '重置失败'
      });
    } finally {
      setIsSettingUp(false);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">同步问题选择</h3>
        <p className="text-sm text-gray-600 mt-1">选择要演示的经典同步问题</p>
      </div>

      <div className="space-y-4">
        {/* 参数配置 */}
        <div className="space-y-3">
          <div>
            <label htmlFor="bufferSize" className="block text-sm font-medium text-gray-700 mb-1">
              缓冲区大小 (生产者-消费者)
            </label>
            <input
              type="number"
              id="bufferSize"
              value={bufferSize}
              onChange={(e) => setBufferSize(parseInt(e.target.value) || 1)}
              min="1"
              max="20"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-600"
            />
          </div>

          <div>
            <label htmlFor="numPhilosophers" className="block text-sm font-medium text-gray-700 mb-1">
              哲学家数量 (哲学家就餐)
            </label>
            <input
              type="number"
              id="numPhilosophers"
              value={numPhilosophers}
              onChange={(e) => setNumPhilosophers(parseInt(e.target.value) || 3)}
              min="3"
              max="10"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-600"
            />
          </div>
        </div>

        {/* 问题选择 */}
        <div className="space-y-2">
          {problems.map((problem) => (
            <button
              key={problem.type}
              onClick={() => handleProblemSelect(problem.type)}
              disabled={isSettingUp}
              className={`w-full p-4 rounded-lg border text-left transition-colors ${
                selectedProblem === problem.type
                  ? 'border-blue-300 bg-blue-50'
                  : 'border-gray-200 bg-white hover:bg-gray-50'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <div className="flex items-start space-x-3">
                <span className="text-2xl">{problem.icon}</span>
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{problem.name}</div>
                  <div className="text-sm text-gray-600 mt-1">{problem.description}</div>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* 重置按钮 */}
        <button
          onClick={handleReset}
          disabled={isSettingUp}
          className="w-full bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isSettingUp ? '重置中...' : '重置'}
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
        {selectedProblem && (
          <div className="bg-blue-50 p-3 rounded-md">
            <div className="text-sm font-medium text-blue-900">
              当前问题: {problems.find(p => p.type === selectedProblem)?.name}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
