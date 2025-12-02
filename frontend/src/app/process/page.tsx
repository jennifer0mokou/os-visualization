/**
 * 进程管理页面
 */

import { ProcessManager } from '@/components/process/ProcessManager';

export default function ProcessPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">进程管理</h1>
        <p className="text-gray-600 mt-1">
          创建和管理进程，展示五态模型和状态转换过程
        </p>
      </div>

      <ProcessManager />
    </div>
  );
}
