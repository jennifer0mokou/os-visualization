/**
 * IPC通信页面
 */

import { IPCManager } from '@/components/ipc/IPCManager';

export default function IPCPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">进程间通信</h1>
        <p className="text-gray-600 mt-1">
          演示IPC机制，生产者-消费者模型可视化
        </p>
      </div>

      <IPCManager />
    </div>
  );
}
