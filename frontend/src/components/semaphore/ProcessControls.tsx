/**
 * 进程控制组件 - 根据不同同步问题显示相应的控制按钮
 */

'use client';

import { useState } from 'react';
import {
  producerAction,
  consumerAction,
  readerEnter,
  readerExit,
  writerEnter,
  writerExit,
  philosopherTakeChopsticks,
  philosopherPutChopsticks
} from '@/hooks/useSemaphoreAPI';
import { SynchronizationProblem } from '@/lib/types';

interface ProcessControlsProps {
  problemType: SynchronizationProblem;
}

export function ProcessControls({ problemType }: ProcessControlsProps) {
  const [processId, setProcessId] = useState(1);
  // 哲学家ID使用0-4，但后端API需要1-5
  const [philosopherId, setPhilosopherId] = useState(0);
  const [isOperating, setIsOperating] = useState(false);
  const [result, setResult] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const handleAction = async (action: string) => {
    setIsOperating(true);
    setResult(null);

    try {
      let response;
      
      switch (action) {
        case 'producer':
          response = await producerAction(processId);
          break;
        case 'consumer':
          response = await consumerAction(processId);
          break;
        case 'reader_enter':
          response = await readerEnter(processId);
          break;
        case 'reader_exit':
          response = await readerExit(processId);
          break;
        case 'writer_enter':
          response = await writerEnter(processId);
          break;
        case 'writer_exit':
          response = await writerExit(processId);
          break;
        case 'philosopher_take':
          response = await philosopherTakeChopsticks(philosopherId);
          break;
        case 'philosopher_put':
          response = await philosopherPutChopsticks(philosopherId);
          break;
        default:
          throw new Error('未知操作');
      }

      if (response.success) {
        setResult({
          type: 'success',
          text: `操作成功: ${response.actions.join(', ')}`
        });
      } else {
        setResult({
          type: 'error',
          text: `操作失败: ${response.actions.join(', ')}`
        });
      }
    } catch (error) {
      setResult({
        type: 'error',
        text: error instanceof Error ? error.message : '操作失败'
      });
    } finally {
      setIsOperating(false);
    }
  };

  const renderControls = () => {
    switch (problemType) {
      case 'producer_consumer':
        return (
          <div className="space-y-3">
            <div>
              <label htmlFor="processId" className="block text-sm font-medium text-gray-700 mb-1">
                进程ID
              </label>
              <input
                type="number"
                id="processId"
                value={processId}
                onChange={(e) => setProcessId(Math.max(1, parseInt(e.target.value) || 1))}
                min="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleAction('producer')}
                disabled={isOperating}
                className="bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isOperating ? '执行中...' : '🏭 生产者'}
              </button>

              <button
                onClick={() => handleAction('consumer')}
                disabled={isOperating}
                className="bg-orange-600 text-white py-2 px-4 rounded-md hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isOperating ? '执行中...' : '🛒 消费者'}
              </button>
            </div>
          </div>
        );

      case 'reader_writer':
        return (
          <div className="space-y-3">
            <div>
              <label htmlFor="processId" className="block text-sm font-medium text-gray-700 mb-1">
                进程ID
              </label>
              <input
                type="number"
                id="processId"
                value={processId}
                onChange={(e) => setProcessId(Math.max(1, parseInt(e.target.value) || 1))}
                min="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-600"
              />
            </div>

            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleAction('reader_enter')}
                  disabled={isOperating}
                  className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                >
                  {isOperating ? '执行中...' : '📖 读者进入'}
                </button>

                <button
                  onClick={() => handleAction('reader_exit')}
                  disabled={isOperating}
                  className="bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                >
                  {isOperating ? '执行中...' : '📖 读者退出'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleAction('writer_enter')}
                  disabled={isOperating}
                  className="bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                >
                  {isOperating ? '执行中...' : '✏️ 写者进入'}
                </button>

                <button
                  onClick={() => handleAction('writer_exit')}
                  disabled={isOperating}
                  className="bg-purple-500 text-white py-2 px-4 rounded-md hover:bg-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                >
                  {isOperating ? '执行中...' : '✏️ 写者退出'}
                </button>
              </div>
            </div>
          </div>
        );

      case 'dining_philosophers':
        return (
          <div className="space-y-3">
            <div>
              <label htmlFor="philosopherId" className="block text-sm font-medium text-gray-700 mb-1">
                选择哲学家
              </label>
              <select
                id="philosopherId"
                value={philosopherId}
                onChange={(e) => setPhilosopherId(parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-600"
              >
                <option value={0}>🧑‍🎓 哲学家 0</option>
                <option value={1}>👨‍🏫 哲学家 1</option>
                <option value={2}>👩‍🔬 哲学家 2</option>
                <option value={3}>👨‍💻 哲学家 3</option>
                <option value={4}>👩‍🎨 哲学家 4</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleAction('philosopher_take')}
                disabled={isOperating}
                className="bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
              >
                {isOperating ? '执行中...' : '🥢 拿起筷子'}
              </button>

              <button
                onClick={() => handleAction('philosopher_put')}
                disabled={isOperating}
                className="bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
              >
                {isOperating ? '执行中...' : '🍽️ 放下筷子'}
              </button>
            </div>

            {/* 哲学家状态图例 */}
            <div className="bg-gray-50 p-3 rounded-md">
              <p className="text-xs font-medium text-gray-700 mb-2">状态说明：</p>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="flex items-center space-x-1 text-gray-600">
                  <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                  <span>思考中</span>
                </div>
                <div className="flex items-center space-x-1 text-gray-600">
                  <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                  <span>等待筷子</span>
                </div>
                <div className="flex items-center space-x-1 text-gray-600">
                  <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                  <span>进餐中</span>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">进程控制</h3>
        <p className="text-sm text-gray-600 mt-1">执行P/V操作，观察同步效果</p>
      </div>

      <div className="space-y-4">
        {renderControls()}

        {/* 结果显示 */}
        {result && (
          <div className={`p-3 rounded-md text-sm ${
            result.type === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : result.type === 'error'
              ? 'bg-red-50 text-red-700 border border-red-200'
              : 'bg-blue-50 text-blue-700 border border-blue-200'
          }`}>
            {result.text}
          </div>
        )}

        {/* 操作说明 */}
        <div className="text-xs text-gray-600 bg-yellow-50 p-3 rounded-md">
          <p className="font-medium mb-1">操作说明：</p>
          <p>• P操作：申请资源 (wait/decrement)</p>
          <p>• V操作：释放资源 (signal/increment)</p>
          <p>• 观察信号量值的变化和阻塞情况</p>
        </div>
      </div>
    </div>
  );
}
