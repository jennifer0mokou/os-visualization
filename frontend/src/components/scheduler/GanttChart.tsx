/**
 * 甘特图组件 - 显示调度过程的时间线
 */

'use client';

import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { SchedulingAlgorithm, SchedulingResult } from '@/lib/types';

interface GanttChartProps {
  algorithm: SchedulingAlgorithm;
  timeQuantum: number;
  schedulingResult: SchedulingResult | null;
}

interface GanttItem {
  id: number;
  name: string;
  start_time: number;
  end_time: number;
}

interface GanttData {
  processes: GanttItem[];
  total_time: number;
  uniqueProcessNames: string[];
}

// 颜色映射
const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#EC4899', '#14B8A6'];

export function GanttChart({ algorithm, timeQuantum, schedulingResult }: GanttChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  // 从调度结果中提取甘特图数据
  const ganttData: GanttData | null = schedulingResult ? {
    processes: schedulingResult.gantt_chart.map(item => ({
      id: item.process_id,
      name: item.process_name,
      start_time: item.start_time,
      end_time: item.end_time,
    })),
    total_time: Math.max(...schedulingResult.gantt_chart.map(item => item.end_time), 0),
    uniqueProcessNames: [...new Set(schedulingResult.gantt_chart.map(item => item.process_name))],
  } : null;

  useEffect(() => {
    if (!chartRef.current || !ganttData || ganttData.processes.length === 0) return;

    // 初始化图表
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
    }

    // 创建进程名称到颜色的映射
    const colorMap: Record<string, string> = {};
    ganttData.uniqueProcessNames.forEach((name, index) => {
      colorMap[name] = COLORS[index % COLORS.length];
    });

    // 构建正确的甘特图数据 - 使用自定义系列渲染
    const renderData = ganttData.processes.map((item, index) => ({
      value: [item.start_time, item.end_time, item.name, index],
      itemStyle: {
        color: colorMap[item.name],
      },
    }));

    const option: echarts.EChartsOption = {
      title: {
        text: `${algorithm.toUpperCase()} 甘特图 ${algorithm === 'rr' ? `(时间片: ${timeQuantum}s)` : ''}`,
        left: 'center',
        top: 10,
        textStyle: {
          fontSize: 16,
        },
      },
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => {
          const data = params.data;
          if (data && data.value) {
            const [start, end, name] = data.value;
            return `<strong>${name}</strong><br/>开始时间: ${start}s<br/>结束时间: ${end}s<br/>持续时间: ${end - start}s`;
          }
          return '';
        },
      },
      legend: {
        data: ganttData.uniqueProcessNames,
        top: 40,
        itemWidth: 14,
        itemHeight: 14,
      },
      grid: {
        left: '8%',
        right: '5%',
        bottom: '15%',
        top: '25%',
      },
      xAxis: {
        type: 'value',
        min: 0,
        max: ganttData.total_time,
        interval: 1,
        name: '时间 (秒)',
        nameLocation: 'middle',
        nameGap: 30,
        splitLine: {
          show: true,
          lineStyle: {
            type: 'dashed',
            color: '#e0e0e0',
          },
        },
        axisLabel: {
          formatter: '{value}',
        },
      },
      yAxis: {
        type: 'category',
        data: ['CPU'],
        axisLine: {
          show: true,
        },
        axisTick: {
          show: false,
        },
      },
      series: [
        {
          type: 'custom',
          renderItem: (params: any, api: any) => {
            const categoryIndex = api.value(3);
            const start = api.coord([api.value(0), 0]);
            const end = api.coord([api.value(1), 0]);
            const height = 30;

            const rectShape = echarts.graphic.clipRectByRect(
              {
                x: start[0],
                y: start[1] - height / 2,
                width: end[0] - start[0],
                height: height,
              },
              {
                x: params.coordSys.x,
                y: params.coordSys.y,
                width: params.coordSys.width,
                height: params.coordSys.height,
              }
            );

            return (
              rectShape && {
                type: 'group',
                children: [
                  {
                    type: 'rect',
                    shape: rectShape,
                    style: api.style({
                      fill: api.visual('color'),
                      stroke: '#fff',
                      lineWidth: 1,
                    }),
                  },
                  {
                    type: 'text',
                    style: {
                      x: rectShape.x + rectShape.width / 2,
                      y: rectShape.y + rectShape.height / 2,
                      text: api.value(2),
                      textAlign: 'center',
                      textVerticalAlign: 'middle',
                      fill: '#fff',
                      fontSize: 11,
                      fontWeight: 'bold',
                    },
                  },
                ],
              }
            );
          },
          encode: {
            x: [0, 1],
            y: 3,
          },
          data: renderData,
        },
      ],
      animationDuration: 800,
      animationEasing: 'cubicOut',
    };

    chartInstance.current.setOption(option, true);

    // 响应式调整
    const handleResize = () => {
      chartInstance.current?.resize();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [ganttData, algorithm, timeQuantum]);

  // 清理图表实例
  useEffect(() => {
    return () => {
      if (chartInstance.current) {
        chartInstance.current.dispose();
        chartInstance.current = null;
      }
    };
  }, []);

  if (!ganttData) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900">甘特图</h3>
          <p className="text-sm text-gray-600 mt-1">
            显示进程调度的时间线和执行顺序
          </p>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center text-gray-500">
            <div className="text-4xl mb-4">📅</div>
            <p>暂无调度结果</p>
            <p className="text-sm mt-1">请先添加进程并执行调度</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">甘特图</h3>
        <p className="text-sm text-gray-600 mt-1">
          显示进程调度的时间线和执行顺序
        </p>
      </div>

      <div
        ref={chartRef}
        className="w-full"
        style={{ height: '200px' }}
      />

      {/* 时间轴标注 */}
      <div className="mt-4 overflow-x-auto">
        <div className="flex items-center min-w-max">
          {ganttData.processes.map((item, index) => (
            <div
              key={`${item.name}-${item.start_time}-${index}`}
              className="flex items-center"
              style={{
                flex: `0 0 ${((item.end_time - item.start_time) / ganttData.total_time) * 100}%`,
              }}
            >
              <div
                className="h-8 flex items-center justify-center text-white text-xs font-medium rounded"
                style={{
                  backgroundColor: COLORS[ganttData.uniqueProcessNames.indexOf(item.name) % COLORS.length],
                  width: '100%',
                  margin: '0 1px',
                }}
              >
                {item.name}
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center mt-1 text-xs text-gray-500 min-w-max">
          <span>0</span>
          {ganttData.processes.map((item, index) => (
            <span
              key={`time-${index}`}
              className="text-right"
              style={{
                flex: `0 0 ${((item.end_time - item.start_time) / ganttData.total_time) * 100}%`,
              }}
            >
              {item.end_time}
            </span>
          ))}
        </div>
      </div>

      {/* 甘特图说明 */}
      <div className="mt-4 text-sm text-gray-600 bg-blue-50 p-3 rounded-md">
        <p className="font-medium mb-1">甘特图说明：</p>
        <p>• 横轴表示时间，每个色块表示一个进程的执行时间段</p>
        <p>• 相同颜色表示同一进程的多次调度（时间片轮转时）</p>
        <p>• 鼠标悬停可查看详细的执行信息</p>
      </div>

      {/* 调度统计信息 */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gray-50 rounded-lg p-3 text-center">
          <div className="text-lg font-bold text-blue-600">
            {ganttData.processes.length}
          </div>
          <div className="text-sm text-gray-600">调度次数</div>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 text-center">
          <div className="text-lg font-bold text-green-600">
            {ganttData.total_time}s
          </div>
          <div className="text-sm text-gray-600">总执行时间</div>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 text-center">
          <div className="text-lg font-bold text-purple-600">
            {ganttData.uniqueProcessNames.length}
          </div>
          <div className="text-sm text-gray-600">进程数量</div>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 text-center">
          <div className="text-lg font-bold text-orange-600">
            {algorithm.toUpperCase()}
          </div>
          <div className="text-sm text-gray-600">调度算法</div>
        </div>
      </div>
    </div>
  );
}
