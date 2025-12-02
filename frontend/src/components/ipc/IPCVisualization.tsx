/**
 * IPC可视化组件 - 生产者-消费者模型
 */

'use client';

import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { useIPCStatus } from '@/hooks/useIPCAPI';

interface IPCVisualizationProps {
  isRunning: boolean;
}

export function IPCVisualization({ isRunning }: IPCVisualizationProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const { status } = useIPCStatus();

  useEffect(() => {
    if (!chartRef.current) return;

    // 初始化图表
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
    }

    // 构建节点数据
    const nodes = [
      {
        id: 'producer',
        name: '生产者',
        x: 150,
        y: 200,
        symbolSize: 60,
        itemStyle: { color: '#10B981' },
        label: { show: true, formatter: '生产者\n进程', color: '#ffffff'},
      },
      {
        id: 'queue',
        name: '消息队列',
        x: 400,
        y: 200,
        symbolSize: Math.max(80, (status?.queue_size || 0) * 10 + 60),
        itemStyle: { color: '#3B82F6' },
        label: {
          show: true,
          formatter: `消息队列\n${status?.queue_size || 0}条消息`,
          color: '#ffffff',
        },
      },
      {
        id: 'consumer',
        name: '消费者',
        x: 650,
        y: 200,
        symbolSize: 60,
        itemStyle: { color: '#F59E0B' },
        label: { show: true, formatter: '消费者\n进程', color: '#ffffff' },
      },
    ];

    // 构建边数据
    const links = [
      {
        source: 'producer',
        target: 'queue',
        label: { show: true, formatter: '生产消息' },
        lineStyle: { color: '#10B981', width: 3 },
      },
      {
        source: 'queue',
        target: 'consumer',
        label: { show: true, formatter: '消费消息' },
        lineStyle: { color: '#F59E0B', width: 3 },
      },
    ];

    // 构建消息列表显示
    const messages = status?.messages || [];
    const recentMessages = messages.slice(-5); // 只显示最近5条消息

    const option = {
      title: {
        text: '生产者-消费者模型',
        left: 'center',
        top: 20,
      },
      tooltip: {
        trigger: 'item',
        formatter: (params: { dataType: string; data: { name: string } }) => {
          if (params.dataType === 'node') {
            return `${params.data.name}`;
          }
          return params.data.name;
        },
      },
      animationDuration: 1000,
      series: [
        {
          type: 'graph',
          layout: 'none',
          data: nodes,
          links: links,
          edgeSymbol: ['circle', 'arrow'],
          edgeSymbolSize: [4, 10],
          focusNodeAdjacency: true,
          roam: true,
          label: {
            show: true,
            position: 'inside',
            fontSize: 12,
            fontWeight: 'bold',
          },
          emphasis: {
            focus: 'adjacency',
            lineStyle: { width: 10 },
          },
        },
      ],
      graphic: recentMessages.length > 0 ? [
        {
          type: 'text',
          left: 'center',
          top: 'bottom',
          style: {
            text: '最近消息记录',
            fontSize: 14,
            fontWeight: 'bold',
            fill: '#333',
          },
        },
        ...recentMessages.map((msg, index) => ({
          type: 'text',
          left: 50,
          top: 350 + index * 20,
          style: {
            text: `${msg.sender}: ${JSON.stringify(msg.content)}`,
            fontSize: 11,
            fill: '#666',
          },
        })),
      ] : [],
    };

    chartInstance.current.setOption(option);

    // 响应式调整
    const handleResize = () => {
      chartInstance.current?.resize();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [status, isRunning]);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">IPC通信可视化</h3>
        <p className="text-sm text-gray-600 mt-1">
          生产者-消费者模型，消息队列状态实时展示
        </p>
      </div>

      <div
        ref={chartRef}
        className="w-full h-96"
        style={{ minHeight: '400px' }}
      />

      {/* 状态统计 */}
      <div className="mt-4 grid grid-cols-3 gap-4 text-center">
        <div className="bg-green-50 rounded-lg p-3">
          <div className="text-lg font-bold text-green-500">
            {status?.producer_id || '无'}
          </div>
          <div className="text-sm text-gray-600">生产者ID</div>
        </div>
        <div className="bg-blue-50 rounded-lg p-3">
          <div className="text-lg font-bold text-blue-500">
            {status?.queue_size || 0} / {status?.max_size || 0}
          </div>
          <div className="text-sm text-gray-600">队列大小</div>
        </div>
        <div className="bg-orange-50 rounded-lg p-3">
          <div className="text-lg font-bold text-orange-500">
            {status?.consumer_id || '无'}
          </div>
          <div className="text-sm text-gray-600">消费者ID</div>
        </div>
      </div>

      {/* 运行状态指示器 */}
      <div className="mt-4 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${isRunning ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
          <span className="text-sm text-gray-600">
            {isRunning ? '模拟运行中' : '模拟已停止'}
          </span>
        </div>
      </div>
    </div>
  );
}
