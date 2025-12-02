/**
 * 进程创建表单组件
 */

'use client';

import { useState } from 'react';
import { createProcess } from '@/hooks/useProcessAPI';
import { CreateProcessRequest } from '@/lib/types';

export function ProcessCreateForm() {
  const [formData, setFormData] = useState<CreateProcessRequest>({
    name: '',
    burst_time: 5,
    priority: 0,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setMessage({ type: 'error', text: '请输入进程名称' });
      return;
    }

    if (formData.burst_time <= 0) {
      setMessage({ type: 'error', text: '执行时间必须大于0' });
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      await createProcess(formData);
      setMessage({ type: 'success', text: '进程创建成功' });
      // 重置表单
      setFormData({
        name: '',
        burst_time: 5,
        priority: 0,
      });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : '创建进程失败'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof CreateProcessRequest, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">创建进程</h3>
        <p className="text-sm text-gray-600 mt-1">输入进程参数创建新的进程</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            进程名称
          </label>
          <input
            type="text"
            id="name"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-600"
            placeholder="输入进程名称"
            required
          />
        </div>

        <div>
          <label htmlFor="burst_time" className="block text-sm font-medium text-gray-700 mb-1">
            执行时间 (秒)
          </label>
          <input
            type="number"
            id="burst_time"
            value={formData.burst_time}
            onChange={(e) => handleInputChange('burst_time', parseFloat(e.target.value) || 0)}
            min="0.1"
            step="0.1"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-600"
            required
          />
        </div>

        <div>
          <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
            优先级
          </label>
          <input
            type="number"
            id="priority"
            value={formData.priority}
            onChange={(e) => handleInputChange('priority', parseInt(e.target.value) || 0)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-600"
          />
        </div>

        {message && (
          <div className={`p-3 rounded-md text-sm ${
            message.type === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message.text}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isSubmitting ? '创建中...' : '创建进程'}
        </button>
      </form>
    </div>
  );
}
