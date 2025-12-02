/**
 * 信号量可视化组件 - 根据不同同步问题显示相应的图表
 */

'use client';

import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { useSemaphoreStatus } from '@/hooks/useSemaphoreAPI';
import { SynchronizationProblem } from '@/lib/types';

interface SemaphoreVisualizationProps {
  problemType: SynchronizationProblem | null;
}

export function SemaphoreVisualization({ problemType }: SemaphoreVisualizationProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const { status } = useSemaphoreStatus();

  const renderProducerConsumerChart = () => {
    const semaphores = status?.semaphores || {};

    return {
      title: {
        text: '生产者-消费者问题',
        left: 'center',
        top: 20,
      },
      tooltip: {
        trigger: 'item',
        formatter: '{b}: {c}',
      },
      animationDuration: 1000,
      series: [
        {
          name: '信号量状态',
          type: 'pie',
          radius: ['40%', '70%'],
          center: ['50%', '50%'],
          data: [
            {
              value: semaphores['empty']?.value || 0,
              name: '空缓冲区',
              itemStyle: { color: '#EF4444' },
            },
            {
              value: semaphores['full']?.value || 0,
              name: '满缓冲区',
              itemStyle: { color: '#10B981' },
            },
            {
              value: semaphores['mutex']?.value || 0,
              name: '互斥锁',
              itemStyle: { color: '#3B82F6' },
            },
          ],
          label: {
            show: true,
            formatter: '{b}\n{c}',
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
        },
      ],
      graphic: [
        {
          type: 'text',
          left: 'center',
          top: 'bottom',
          style: {
            text: `读者数量: ${status?.reader_count || 0}`,
            fontSize: 14,
            fill: '#666',
          },
        },
      ],
    };
  };

  const renderReaderWriterChart = () => {
    const semaphores = status?.semaphores || {};

    return {
      title: {
        text: '读者-写者问题',
        left: 'center',
        top: 20,
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: ['读者互斥锁', '写者互斥锁', '资源互斥锁'],
      },
      yAxis: {
        type: 'value',
        name: '信号量值',
      },
      animationDuration: 1000,
      series: [
        {
          name: '信号量值',
          type: 'bar',
          data: [
            {
              value: semaphores['read_mutex']?.value || 0,
              itemStyle: { color: '#3B82F6' },
            },
            {
              value: semaphores['write_mutex']?.value || 0,
              itemStyle: { color: '#8B5CF6' },
            },
            {
              value: semaphores['resource']?.value || 0,
              itemStyle: { color: '#F59E0B' },
            },
          ],
          label: {
            show: true,
            position: 'top',
          },
        },
      ],
      graphic: [
        {
          type: 'text',
          left: 'center',
          top: 'bottom',
          style: {
            text: `当前读者数量: ${status?.reader_count || 0}`,
            fontSize: 14,
            fill: '#666',
          },
        },
      ],
    };
  };

  const renderDiningPhilosophersChart = () => {
    // 哲学家就餐问题的圆形布局
    const philosophers = [];
    const chopsticks = [];
    const numPhilosophers = 5; // 默认5个哲学家

    for (let i = 0; i < numPhilosophers; i++) {
      const angle = (i * 360) / numPhilosophers;
      const x = 200 + 150 * Math.cos((angle * Math.PI) / 180);
      const y = 200 + 150 * Math.sin((angle * Math.PI) / 180);

      philosophers.push({
        id: `philosopher_${i}`,
        name: `哲学家 ${i}`,
        x: x,
        y: y,
        symbolSize: 40,
        itemStyle: { color: '#F59E0B' },
        label: { show: true, formatter: `P${i}` },
      });

      // 筷子位置（在哲学家之间）
      const chopstickAngle = angle + 180 / numPhilosophers;
      const cx = 200 + 100 * Math.cos((chopstickAngle * Math.PI) / 180);
      const cy = 200 + 100 * Math.sin((chopstickAngle * Math.PI) / 180);

      chopsticks.push({
        id: `chopstick_${i}`,
        name: `筷子 ${i}`,
        x: cx,
        y: cy,
        symbolSize: 20,
        itemStyle: status?.semaphores[`chopstick_${i}`] ? { color: status.semaphores[`chopstick_${i}`].value === 0 ? '#F59E0B' : ( status.semaphores[`chopstick_${i}`].value > 0 ? '#6B7280' : '#FF0000' ) } : {},
        label: { show: true, formatter: `C${i}` },
      });
    }

    return {
      title: {
        text: '哲学家就餐问题',
        left: 'center',
        top: 20,
      },
      tooltip: {
        trigger: 'item',
        formatter: '{b}',
      },
      animationDuration: 1000,
      series: [
        {
          type: 'graph',
          layout: 'none',
          data: [...philosophers, ...chopsticks],
          focusNodeAdjacency: true,
          roam: true,
          label: {
            show: true,
            position: 'bottom',
            fontSize: 12,
          },
          emphasis: {
            focus: 'adjacency',
            lineStyle: { width: 10 },
          },
        },
      ],
      graphic: [
        {
          type: 'text',
          left: 'center',
          top: 'bottom',
          style: {
            text: '哲学家和筷子的分布，每个哲学家需要两根相邻的筷子',
            fontSize: 12,
            fill: '#666',
          },
        },
      ],
    };
  };

  useEffect(() => {
    if (!chartRef.current || !problemType) {
      // 如果 DOM 元素不存在或 problemType 为 null，销毁实例
      if (chartInstance.current) {
        echarts.dispose(chartInstance.current);
        chartInstance.current = null;
      }
      return;
    }

    // 初始化图表
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
    }

    const option = (() => {
      switch (problemType) {
        case 'producer_consumer':
          return renderProducerConsumerChart();
        case 'reader_writer':
          return renderReaderWriterChart();
        case 'dining_philosophers':
          return renderDiningPhilosophersChart();
        default:
          return null;
      }
    })();

    if (option) {
      chartInstance.current.clear();
      chartInstance.current.setOption(option);
    } else {
      echarts.dispose(chartInstance.current);
      chartInstance.current = null;
    }

    // 响应式调整
    const handleResize = () => {
      chartInstance.current?.resize();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [status, problemType]);

  if (!problemType) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-center h-96">
          <div className="text-center text-gray-500">
            <div className="text-4xl mb-4">🔄</div>
            <p>请先选择一个同步问题</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">信号量可视化</h3>
        <p className="text-sm text-gray-600 mt-1">
          实时显示信号量状态和进程同步情况
        </p>
      </div>

      <div
        ref={chartRef}
        className="w-full h-96"
        style={{ minHeight: '400px' }}
      />

      {/* 信号量状态详情 */}
      <div className="mt-4">
        <h4 className="text-sm font-medium text-gray-900 mb-2">信号量状态详情</h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {status?.semaphores && Object.entries(status.semaphores).map(([name, semaphore]) => (
            <div key={name} className="bg-gray-50 rounded-lg p-3">
              <div className="text-sm font-medium text-gray-900">{name}</div>
              <div className="text-lg font-bold text-blue-600">{semaphore.value}</div>
              <div className="text-xs text-gray-600">
                阻塞队列: {semaphore.waiting_queue.length}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 读者数量显示（仅读者-写者问题） */}
      {problemType === 'reader_writer' && (
        <div className="mt-4 text-center">
          <div className="inline-block bg-blue-50 rounded-lg px-4 py-2">
            <div className="text-sm text-gray-600">当前读者数量</div>
            <div className="text-2xl font-bold text-blue-600">
              {status?.reader_count || 0}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
