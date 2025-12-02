/**
 * 消息发送组件
 */

'use client';

import { useState } from 'react';
import { sendMessage, receiveMessage } from '@/hooks/useIPCAPI';

export function MessageSender() {
  const [message, setMessage] = useState('');
  const [sender, setSender] = useState('User');
  const [isSending, setIsSending] = useState(false);
  const [isReceiving, setIsReceiving] = useState(false);
  const [result, setResult] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const handleSend = async () => {
    if (!message.trim()) {
      setResult({ type: 'error', text: '请输入消息内容' });
      return;
    }

    setIsSending(true);
    setResult(null);

    try {
      const response = await sendMessage(message, sender);
      setResult({ type: 'success', text: response.message });
      setMessage(''); // 清空输入
    } catch (error) {
      setResult({
        type: 'error',
        text: error instanceof Error ? error.message : '发送消息失败'
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleReceive = async () => {
    setIsReceiving(true);
    setResult(null);

    try {
      const response = await receiveMessage();
      if (response.data) {
        setResult({
          type: 'info',
          text: `收到消息: ${JSON.stringify(response.data.content)}`
        });
      } else {
        setResult({ type: 'info', text: response.message });
      }
    } catch (error) {
      setResult({
        type: 'error',
        text: error instanceof Error ? error.message : '接收消息失败'
      });
    } finally {
      setIsReceiving(false);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">手动消息操作</h3>
        <p className="text-sm text-gray-600 mt-1">发送或接收IPC消息</p>
      </div>

      <div className="space-y-4">
        {/* 发送消息表单 */}
        <div className="space-y-3">
          <div>
            <label htmlFor="sender" className="block text-sm font-medium text-gray-700 mb-1">
              发送者
            </label>
            <input
              type="text"
              id="sender"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-600"
              placeholder="发送者名称"
            />
          </div>

          <div>
            <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
              消息内容
            </label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-gray-600"
              placeholder="输入要发送的消息内容"
            />
          </div>

          <div className="flex space-x-2">
            <button
              onClick={handleSend}
              disabled={isSending}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSending ? '发送中...' : '发送消息'}
            </button>

            <button
              onClick={handleReceive}
              disabled={isReceiving}
              className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isReceiving ? '接收中...' : '接收消息'}
            </button>
          </div>
        </div>

        {/* 结果显示 */}
        {result && (
          <div className={`p-3 rounded-md text-sm ${
            result.type === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : result.type === 'error'
              ? 'bg-red-50 text-red-700 border border-red-200'
              : 'bg-blue-50 text-blue-700 border border-blue-200'
          }`}>
            {result.text}
          </div>
        )}

        {/* 说明 */}
        <div className="text-xs text-gray-600 bg-yellow-50 p-3 rounded-md">
          <p className="font-medium mb-1">操作说明：</p>
          <p>• 发送消息：将消息放入队列</p>
          <p>• 接收消息：从队列取出消息</p>
          <p>• 消息以JSON格式存储</p>
        </div>
      </div>
    </div>
  );
}
