/**
 * 通用控制面板组件
 */

import { ReactNode } from 'react';

interface ControlPanelProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function ControlPanel({
  title,
  description,
  children,
  className = ''
}: ControlPanelProps) {
  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        {description && (
          <p className="text-sm text-gray-600 mt-1">{description}</p>
        )}
      </div>
      {children}
    </div>
  );
}
