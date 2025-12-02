/**
 * 信号量同步页面
 */

import { SemaphoreManager } from '@/components/semaphore/SemaphoreManager';

export default function SemaphorePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">信号量同步</h1>
        <p className="text-gray-600 mt-1">
          解决经典同步问题，P/V操作动态演示
        </p>
      </div>

      <SemaphoreManager />
    </div>
  );
}
