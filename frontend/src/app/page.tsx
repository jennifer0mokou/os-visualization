import Link from 'next/link';

const modules = [
  {
    title: '进程管理',
    description: '创建和管理进程，展示五态模型和状态转换',
    href: '/process',
    icon: '⚙️',
    features: ['进程创建', '状态转换', '生命周期管理']
  },
  {
    title: '进程间通信',
    description: '演示IPC机制，生产者-消费者模型可视化',
    href: '/ipc',
    icon: '📨',
    features: ['消息队列', '数据流可视化', '实时通信']
  },
  {
    title: '信号量同步',
    description: '解决经典同步问题，P/V操作动态演示',
    href: '/semaphore',
    icon: '🔒',
    features: ['生产者-消费者', '读者-写者', '哲学家就餐']
  },
  {
    title: 'CPU调度',
    description: '比较调度算法，甘特图动态展示执行过程',
    href: '/scheduler',
    icon: '⚡',
    features: ['FCFS/RR/SJF', '甘特图', '性能指标']
  }
];

export default function Home() {
  return (
    <div className="max-w-6xl mx-auto">
      {/* 欢迎区域 */}
      <div className="text-center mb-12">
        <div className="text-6xl mb-6">🖥️</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          操作系统综合实验可视化系统
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          通过直观的图形界面学习操作系统核心概念，包括进程管理、进程间通信、
          信号量同步机制和CPU调度算法的可视化演示。
        </p>
      </div>

      {/* 功能模块网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {modules.map((module) => (
          <Link
            key={module.href}
            href={module.href}
            className="block bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg hover:border-blue-300 transition-all duration-200 group"
          >
            <div className="flex items-start space-x-4">
              <div className="text-3xl">{module.icon}</div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                  {module.title}
                </h3>
                <p className="text-gray-600 mb-4">
                  {module.description}
                </p>
                <div className="flex flex-wrap gap-2">
                  {module.features.map((feature) => (
                    <span
                      key={feature}
                      className="px-2 py-1 bg-gray-100 text-gray-700 text-sm rounded-md"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* 系统信息 */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          系统特性
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-2xl mb-2">🎯</div>
            <h3 className="font-medium text-gray-900 mb-1">教育导向</h3>
            <p className="text-sm text-gray-600">
              专为操作系统课程设计，提供直观的可视化教学
            </p>
          </div>
          <div className="text-center">
            <div className="text-2xl mb-2">⚡</div>
            <h3 className="font-medium text-gray-900 mb-1">实时交互</h3>
            <p className="text-sm text-gray-600">
              支持实时状态监控和动态演示过程
            </p>
          </div>
          <div className="text-center">
            <div className="text-2xl mb-2">🔬</div>
            <h3 className="font-medium text-gray-900 mb-1">算法完整</h3>
            <p className="text-sm text-gray-600">
              实现操作系统经典算法和同步问题
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
