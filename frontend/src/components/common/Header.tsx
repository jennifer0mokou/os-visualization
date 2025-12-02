/**
 * 顶部标题栏组件
 */

'use client';

import { useEffect, useState } from 'react';
import { API_BASE_URL } from '@/lib/api';

type BackendStatus = 'checking' | 'online' | 'offline';

export function Header() {
  const [backendStatus, setBackendStatus] = useState<BackendStatus>('checking');

  useEffect(() => {
    const checkBackendStatus = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/`, {
          method: 'GET',
          signal: AbortSignal.timeout(3000), // 3秒超时
        });
        if (response.ok) {
          setBackendStatus('online');
        } else {
          setBackendStatus('offline');
        }
      } catch (error) {
        setBackendStatus('offline');
      }
    };

    // 初始检查
    checkBackendStatus();

    // 每30秒检查一次
    const interval = setInterval(checkBackendStatus, 30000);

    return () => clearInterval(interval);
  }, []);

  const statusConfig = {
    checking: {
      color: 'bg-yellow-500',
      text: '检查中...',
      animate: true,
    },
    online: {
      color: 'bg-green-500',
      text: '后端服务运行中',
      animate: true,
    },
    offline: {
      color: 'bg-red-500',
      text: '后端服务离线',
      animate: false,
    },
  };

  const status = statusConfig[backendStatus];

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
            <div className={`w-2 h-2 ${status.color} rounded-full ${status.animate ? 'animate-pulse' : ''}`}></div>
            <span className="text-sm text-gray-600">{status.text}</span>
          </div>

          {backendStatus === 'offline' && (
            <button
              onClick={() => {
                setBackendStatus('checking');
                // 触发重新检查
                fetch(`${API_BASE_URL}/`, { method: 'GET', signal: AbortSignal.timeout(3000) })
                  .then(res => setBackendStatus(res.ok ? 'online' : 'offline'))
                  .catch(() => setBackendStatus('offline'));
              }}
              className="text-xs text-blue-600 hover:text-blue-800 underline"
            >
              重试连接
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
