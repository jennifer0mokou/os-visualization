/**
 * 调度结果组件 - 显示调度算法的性能指标
 */

'use client';

import React from 'react';
import { SchedulingResult } from '@/lib/types';

interface SchedulingResultsProps {
  schedulingResult: SchedulingResult | null;
}

export function SchedulingResults({ schedulingResult }: SchedulingResultsProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">调度结果</h3>
        <p className="text-sm text-gray-600 mt-1">
          显示调度算法的性能指标和统计信息
        </p>
      </div>

      {schedulingResult ? (
        <div className="space-y-4">
          {/* 主要指标 */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">
                {schedulingResult.average_waiting_time.toFixed(1)}
              </div>
              <div className="text-sm text-gray-600">平均等待时间 (秒)</div>
            </div>

            <div className="bg-green-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-green-600">
                {schedulingResult.average_turnaround_time.toFixed(1)}
              </div>
              <div className="text-sm text-gray-600">平均周转时间 (秒)</div>
            </div>

            <div className="bg-purple-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">
                {(() => {
                  const totalTime = Math.max(...schedulingResult.gantt_chart.map(item => item.end_time), 0);
                  const busyTime = schedulingResult.gantt_chart.reduce((sum, item) => sum + (item.end_time - item.start_time), 0);
                  return totalTime > 0 ? ((busyTime / totalTime) * 100).toFixed(1) : '0.0';
                })()}%
              </div>
              <div className="text-sm text-gray-600">CPU利用率</div>
            </div>

            <div className="bg-orange-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-orange-600">
                {Math.max(...schedulingResult.gantt_chart.map(item => item.end_time), 0)}
              </div>
              <div className="text-sm text-gray-600">总执行时间 (秒)</div>
            </div>

            <div className="bg-red-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-red-600">
                {(schedulingResult.processes.length / Math.max(...schedulingResult.gantt_chart.map(item => item.end_time), 1)).toFixed(2)}
              </div>
              <div className="text-sm text-gray-600">吞吐量 (进程/秒)</div>
            </div>

            <div className="bg-indigo-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-indigo-600">
                {(() => {
                  const totalTime = Math.max(...schedulingResult.gantt_chart.map(item => item.end_time), 0);
                  const busyTime = schedulingResult.gantt_chart.reduce((sum, item) => sum + (item.end_time - item.start_time), 0);
                  const utilization = totalTime > 0 ? (busyTime / totalTime) : 0;
                  return ((1 - utilization) * 100).toFixed(1);
                })()}%
              </div>
              <div className="text-sm text-gray-600">CPU空闲率</div>
            </div>
          </div>

          {/* 详细说明 */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-gray-900 mb-3">性能指标说明</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="font-medium text-gray-700">平均等待时间</p>
                <p className="text-gray-600">进程从到达到开始执行的平均等待时间</p>
              </div>
              <div>
                <p className="font-medium text-gray-700">平均周转时间</p>
                <p className="text-gray-600">进程从到达到完成执行的平均总时间</p>
              </div>
              <div>
                <p className="font-medium text-gray-700">CPU利用率</p>
                <p className="text-gray-600">CPU实际工作时间占总时间的百分比</p>
              </div>
              <div>
                <p className="font-medium text-gray-700">吞吐量</p>
                <p className="text-gray-600">单位时间内完成的进程数量</p>
              </div>
            </div>
          </div>

          {/* 算法对比提示 */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start space-x-2">
              <div className="text-yellow-600">💡</div>
              <div className="text-sm">
                <p className="font-medium text-yellow-800 mb-1">算法对比建议</p>
                <p className="text-yellow-700">
                  尝试不同的调度算法，观察等待时间、周转时间和CPU利用率的变化。
                  FCFS适合长作业，RR适合交互式系统，SJF适合短作业优先。
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center h-32">
          <div className="text-center text-gray-500">
            <div className="text-4xl mb-4">📊</div>
            <p>暂无调度结果，请先执行调度</p>
          </div>
        </div>
      )}
    </div>
  );
}
