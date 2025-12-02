/**
 * 进程管理器主组件
 */

'use client';

import { useState } from 'react';
import { ProcessList } from './ProcessList';
import { ProcessCreateForm } from './ProcessCreateForm';
import { ProcessStateChart } from './ProcessStateChart';
import { ControlPanel } from '../common/ControlPanel';

export function ProcessManager() {
  const [selectedProcessId, setSelectedProcessId] = useState<number | null>(null);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 左侧控制面板 */}
      <div className="lg:col-span-1 space-y-6">
        <ProcessCreateForm />
        <ControlPanel
          title="进程控制"
          description="选择进程进行状态控制操作"
        >
          <ProcessList
            selectedProcessId={selectedProcessId}
            onProcessSelect={setSelectedProcessId}
          />
        </ControlPanel>
      </div>

      {/* 右侧可视化区域 */}
      <div className="lg:col-span-2">
        <ProcessStateChart selectedProcessId={selectedProcessId} />
      </div>
    </div>
  );
}
