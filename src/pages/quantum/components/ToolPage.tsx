

import React from 'react';
import type { Tool } from '../qv_types';

interface ToolPageProps {
  tool: Tool;
  children: React.ReactNode;
}

export const ToolPage: React.FC<ToolPageProps> = ({ tool, children }) => {
  return (
    <div className="h-full flex flex-col animate-fadeIn">
      <header className="mb-6 pb-4 border-b border-cyan-500/20">
        <div className="flex items-center space-x-4">
          <div className="text-cyan-400">{React.cloneElement(tool.icon as React.ReactElement, { className: 'w-8 h-8' })}</div>
          <h2 className="text-3xl font-bold text-white font-orbitron">{tool.name}</h2>
        </div>
        <p className="mt-2 text-gray-400">{tool.longDescription}</p>
      </header>
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>
    </div>
  );
};

