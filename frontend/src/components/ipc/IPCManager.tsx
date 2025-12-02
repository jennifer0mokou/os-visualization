/**
 * IPC管理器主组件
 */

'use client';

import { IPCControlPanel } from './IPCControlPanel';
import { IPCVisualization } from './IPCVisualization';
import { MessageSender } from './MessageSender';
import { useIPCStatus } from '@/hooks/useIPCAPI';

export function IPCManager() {
  const { status, mutate } = useIPCStatus();
  const isRunning = status?.is_running || false;

  const handleRunningChange = () => {
    // 刷新状态以从后端获取最新状态
    mutate();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 左侧控制面板 */}
      <div className="lg:col-span-1 space-y-6">
        <IPCControlPanel
          isRunning={isRunning}
          onRunningChange={handleRunningChange}
        />
        <MessageSender />
      </div>

      {/* 右侧可视化区域 */}
      <div className="lg:col-span-2">
        <IPCVisualization isRunning={isRunning} />
      </div>
    </div>
  );
}
