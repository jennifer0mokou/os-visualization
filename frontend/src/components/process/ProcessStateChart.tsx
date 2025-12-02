/**
 * 进程状态图表组件 - 五态模型可视化
 */

'use client';

import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { useProcesses } from '@/hooks/useProcessAPI';
import { ProcessState } from '@/lib/types';

interface ProcessStateChartProps {
  selectedProcessId: number | null;
}

const stateNodes = [
  { name: '新建', state: 'new' as ProcessState, x: 100, y: 200 },
  { name: '就绪', state: 'ready' as ProcessState, x: 300, y: 100 },
  { name: '运行', state: 'running' as ProcessState, x: 500, y: 200 },
  { name: '阻塞', state: 'blocked' as ProcessState, x: 300, y: 300 },
  { name: '终止', state: 'terminated' as ProcessState, x: 700, y: 200 },
];

const stateTransitions = [
  { source: '新建', target: '就绪', label: '创建' },
  { source: '就绪', target: '运行', label: '调度' },
  { source: '运行', target: '就绪', label: '时间片到' },
  { source: '运行', target: '阻塞', label: 'I/O请求' },
  { source: '阻塞', target: '就绪', label: 'I/O完成' },
  { source: '运行', target: '终止', label: '正常结束' },
  { source: '新建', target: '终止', label: '创建失败' },
  { source: '就绪', target: '终止', label: '强制终止' },
  { source: '阻塞', target: '终止', label: '强制终止' },
];

  // 获取状态颜色
  function getStateColor(state: ProcessState, isSelected: boolean = false): string {
    const baseColors: Record<ProcessState, string> = {
      new: '#9CA3AF',
      ready: '#3B82F6',
      running: '#10B981',
      blocked: '#F59E0B',
      terminated: '#EF4444',
    };

    if (isSelected) {
      return baseColors[state];
    }

    // 未选中状态使用更浅的颜色
    return baseColors[state] + '40'; // 添加透明度
  }

export function ProcessStateChart({ selectedProcessId }: ProcessStateChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const { processes } = useProcesses();

  useEffect(() => {
    if (!chartRef.current) return;

    // 初始化图表
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
    }

    // 计算各状态的进程数量
    const stateCounts = processes.reduce((acc, process) => {
      acc[process.state] = (acc[process.state] || 0) + 1;
      return acc;
    }, {} as Record<ProcessState, number>);

    // 构建节点数据
    const nodes = stateNodes.map(node => ({
      name: node.name,
      x: node.x,
      y: node.y,
      symbolSize: Math.max(60, (stateCounts[node.state] || 0) * 20 + 40),
      itemStyle: {
        color: getStateColor(node.state, selectedProcessId ? processes.find(p => p.id === selectedProcessId)?.state === node.state : false),
      },
      label: {
        show: true,
        formatter: `${node.name}\n${stateCounts[node.state] || 0}个进程`,
        fontSize: 12,
        fontWeight: 'bold',
        color: '#4f4f4f',
      },
    }));

    // 构建边数据
    const links = stateTransitions.map(transition => ({
      source: transition.source,
      target: transition.target,
      label: {
        show: true,
        formatter: transition.label,
        fontSize: 10,
      },
      lineStyle: {
        color: '#666',
        width: 2,
        curveness: 0.2,
      },
    }));

    const option = {
      title: {
        text: '进程五态模型',
        left: 'center',
        top: 20,
      },
      tooltip: {
        trigger: 'item',
        formatter: (params: { dataType: string; name: string }) => {
          if (params.dataType === 'node') {
            const state = stateNodes.find(n => n.name === params.name)?.state;
            const count = stateCounts[state as ProcessState] || 0;
            return `${params.name}<br/>进程数量: ${count}`;
          }
          return params.name;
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
          },
          emphasis: {
            focus: 'adjacency',
            lineStyle: {
              width: 10,
            },
          },
        },
      ],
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
  }, [processes, selectedProcessId]);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">进程状态可视化</h3>
        <p className="text-sm text-gray-600 mt-1">
          五态模型状态转换图，节点大小表示进程数量
        </p>
      </div>

      <div
        ref={chartRef}
        className="w-full h-96"
        style={{ minHeight: '400px' }}
      />

      {/* 图例说明 */}
      <div className="mt-4 grid grid-cols-5 gap-2 text-sm">
        {stateNodes.map((node) => (
          <div key={node.state} className="flex items-center space-x-2">
            <div
              className="w-4 h-4 rounded"
              style={{ backgroundColor: getStateColor(node.state) }}
            ></div>
            <span className="text-gray-600">{node.name}</span>
          </div>
        ))}
      </div>

      {/* 统计信息 */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
        {stateNodes.map((node) => {
          const count = processes.filter(p => p.state === node.state).length;
          return (
            <div key={node.state} className="bg-gray-50 rounded-lg p-3">
              <div className="text-2xl font-bold text-gray-900">{count}</div>
              <div className="text-sm text-gray-600">{node.name}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
