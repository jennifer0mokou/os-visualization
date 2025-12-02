/**
 * CPU调度页面
 */

import { SchedulerManager } from '@/components/scheduler/SchedulerManager';

export default function SchedulerPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">CPU调度算法</h1>
        <p className="text-gray-600 mt-1">
          实现FCFS、RR、SJF三种调度算法，甘特图动态展示
        </p>
      </div>

      <SchedulerManager />
    </div>
  );
}
