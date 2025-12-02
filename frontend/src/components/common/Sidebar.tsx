/**
 * 侧边栏导航组件
 */

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navigation = [
  {
    name: '进程管理',
    href: '/process',
    icon: '⚙️',
    description: '进程创建与状态管理'
  },
  {
    name: '进程间通信',
    href: '/ipc',
    icon: '📨',
    description: 'IPC机制演示'
  },
  {
    name: '信号量同步',
    href: '/semaphore',
    icon: '🔒',
    description: '同步问题解决'
  },
  {
    name: 'CPU调度',
    href: '/scheduler',
    icon: '⚡',
    description: '调度算法比较'
  }
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-white border-r border-gray-200">
      <div className="p-6">
        <Link href="/" className="block">
          <div className="text-center">
            <div className="text-2xl mb-2">🖥️</div>
            <h2 className="text-sm font-medium text-gray-900">OS实验平台</h2>
          </div>
        </Link>
      </div>

      <nav className="px-4 pb-4">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={`block px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-lg">{item.icon}</span>
                    <div>
                      <div className="font-medium">{item.name}</div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {item.description}
                      </div>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-4 mt-8">
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-900 mb-2">
            实验指导
          </h3>
          <p className="text-xs text-gray-600 leading-relaxed">
            通过可视化界面学习操作系统核心概念，包括进程管理、同步机制和调度算法。
          </p>
        </div>
      </div>
    </aside>
  );
}
