/**
 * CPU调度器管理器主组件
 */

'use client';

import { useState } from 'react';
import { AlgorithmSelector } from './AlgorithmSelector';
import { ProcessTable } from './ProcessTable';
import { GanttChart } from './GanttChart';
import { SchedulingResults } from './SchedulingResults';
import { SchedulingAlgorithm, SchedulingResult } from '@/lib/types';

export function SchedulerManager() {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<SchedulingAlgorithm>('fcfs');
  const [timeQuantum, setTimeQuantum] = useState(2);
  const [schedulingResult, setSchedulingResult] = useState<SchedulingResult | null>(null);

  const handleSchedulingComplete = (result: SchedulingResult) => {
    setSchedulingResult(result);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 左侧控制面板 */}
      <div className="lg:col-span-1 space-y-6">
        <AlgorithmSelector
          selectedAlgorithm={selectedAlgorithm}
          onAlgorithmSelect={setSelectedAlgorithm}
          timeQuantum={timeQuantum}
          onTimeQuantumChange={setTimeQuantum}
          onSchedulingComplete={handleSchedulingComplete}
        />
        <ProcessTable />
      </div>

      {/* 右侧可视化区域 */}
      <div className="lg:col-span-2 space-y-6">
        <GanttChart
          algorithm={selectedAlgorithm}
          timeQuantum={timeQuantum}
          schedulingResult={schedulingResult}
        />
        <SchedulingResults schedulingResult={schedulingResult} />
      </div>
    </div>
  );
}
