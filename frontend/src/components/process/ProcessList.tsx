/**
 * 进程列表组件
 */

'use client';

import { useProcesses, startProcess, pauseProcess, blockProcess, wakeProcess, terminateProcess, resetProcesses, executeProcess } from '@/hooks/useProcessAPI';
import { Process, ProcessState } from '@/lib/types';

interface ProcessListProps {
  selectedProcessId: number | null;
  onProcessSelect: (processId: number | null) => void;
}

const stateColors: Record<ProcessState, string> = {
  new: 'bg-gray-100 text-gray-800',
  ready: 'bg-blue-100 text-blue-800',
  running: 'bg-green-100 text-green-800',
  blocked: 'bg-yellow-100 text-yellow-800',
  terminated: 'bg-red-100 text-red-800',
};

const stateLabels: Record<ProcessState, string> = {
  new: '新建',
  ready: '就绪',
  running: '运行',
  blocked: '阻塞',
  terminated: '终止',
};

export function ProcessList({ selectedProcessId, onProcessSelect }: ProcessListProps) {
  const { processes, isLoading, mutate } = useProcesses();

  const handleProcessAction = async (processId: number, action: string) => {
    try {
      switch (action) {
        case 'start':
          await startProcess(processId);
          break;
        case 'pause':
          await pauseProcess(processId);
          break;
        case 'execute':
          await executeProcess(processId, 1); // 执行1秒时间片
          break;
        case 'block':
          await blockProcess(processId);
          break;
        case 'wake':
          await wakeProcess(processId);
          break;
        case 'terminate':
          await terminateProcess(processId);
          break;
      }
      mutate(); // 刷新数据
    } catch (error) {
      console.error(`Process ${action} failed:`, error);
    }
  };

  const handleResetAll = async () => {
    try {
      await resetProcesses();
      mutate();
      onProcessSelect(null);
    } catch (error) {
      console.error('Reset processes failed:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="h-16 bg-gray-200 rounded-md"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 进程列表 */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {processes.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            暂无进程，请先创建进程
          </div>
        ) : (
          processes.map((process) => (
            <div
              key={process.id}
              className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                selectedProcessId === process.id
                  ? 'border-blue-300 bg-blue-50'
                  : 'border-gray-200 bg-white hover:bg-gray-50'
              }`}
              onClick={() => onProcessSelect(
                selectedProcessId === process.id ? null : process.id
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="font-medium text-gray-900">
                    {process.name} (ID: {process.id})
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${stateColors[process.state]}`}>
                    {stateLabels[process.state]}
                  </span>
                </div>
                <div className="text-sm text-gray-500">
                  优先级: {process.priority}
                </div>
              </div>

              <div className="mt-2 text-sm text-gray-600">
                执行时间: {process.burst_time}s |
                剩余时间: {process.remaining_time.toFixed(1)}s |
                等待时间: {process.waiting_time.toFixed(1)}s
              </div>

              {/* 进程控制按钮 */}
              {selectedProcessId === process.id && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {process.state === 'new' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleProcessAction(process.id, 'start');
                      }}
                      className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                    >
                      启动
                    </button>
                  )}

                  {process.state === 'running' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleProcessAction(process.id, 'pause');
                      }}
                      className="px-3 py-1 bg-yellow-600 text-white text-sm rounded hover:bg-yellow-700 transition-colors"
                    >
                      暂停
                    </button>
                  )}

                  {(process.state === 'ready' || process.state === 'running') && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleProcessAction(process.id, 'execute');
                      }}
                      className="px-3 py-1 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700 transition-colors"
                    >
                      执行1s时间片
                    </button>
                  )}

                  {(process.state === 'running' || process.state === 'ready') && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleProcessAction(process.id, 'block');
                      }}
                      className="px-3 py-1 bg-orange-600 text-white text-sm rounded hover:bg-orange-700 transition-colors"
                    >
                      阻塞
                    </button>
                  )}

                  {process.state === 'blocked' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleProcessAction(process.id, 'wake');
                      }}
                      className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                    >
                      唤醒
                    </button>
                  )}

                  {process.state !== 'terminated' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleProcessAction(process.id, 'terminate');
                      }}
                      className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition-colors"
                    >
                      终止
                    </button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* 重置按钮 */}
      {processes.length > 0 && (
        <button
          onClick={handleResetAll}
          className="w-full px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
        >
          重置所有进程
        </button>
      )}
    </div>
  );
}
