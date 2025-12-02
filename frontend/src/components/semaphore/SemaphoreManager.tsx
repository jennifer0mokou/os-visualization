/**
 * 信号量管理器主组件
 */

'use client';

import { useState } from 'react';
import { ProblemSelector } from './ProblemSelector';
import { SemaphoreVisualization } from './SemaphoreVisualization';
import { ProcessControls } from './ProcessControls';
import { SynchronizationProblem } from '@/lib/types';

export function SemaphoreManager() {
  const [selectedProblem, setSelectedProblem] = useState<SynchronizationProblem | null>(null);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 左侧控制面板 */}
      <div className="lg:col-span-1 space-y-6">
        <ProblemSelector
          selectedProblem={selectedProblem}
          onProblemSelect={setSelectedProblem}
        />
        {selectedProblem && (
          <ProcessControls problemType={selectedProblem} />
        )}
      </div>

      {/* 右侧可视化区域 */}
      <div className="lg:col-span-2">
        <SemaphoreVisualization problemType={selectedProblem} />
      </div>
    </div>
  );
}
