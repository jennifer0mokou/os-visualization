/**
 * 顶部标题栏组件
 */

export function Header() {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            操作系统综合实验可视化系统
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            进程管理 • IPC通信 • 信号量同步 • CPU调度算法
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-600">后端服务运行中</span>
          </div>
        </div>
      </div>
    </header>
  );
}
