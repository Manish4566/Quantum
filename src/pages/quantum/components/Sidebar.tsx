

import React from 'react';
import { TOOLS, TOOL_ORDER } from '../qv_constants';
import type { PageId } from '../qv_types';

interface SidebarProps {
  currentPage: PageId;
  setCurrentPage: (page: PageId) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage }) => {
  return (
    <nav className="w-16 md:w-64 bg-gray-900/30 backdrop-blur-lg border-r border-cyan-500/20 flex flex-col h-full">
      <div className="p-4 border-b border-cyan-500/20">
        <h1 className="text-xl md:text-2xl font-bold text-cyan-400 font-orbitron hidden md:block">
          QuantumVision AI
        </h1>
        <div className="md:hidden text-cyan-400 font-bold text-2xl font-orbitron">QV</div>
      </div>
      <ul className="flex-1 overflow-y-auto">
        {TOOL_ORDER.map((toolId) => {
          const tool = TOOLS[toolId];
          if (!tool) return null;
          const isActive = currentPage === tool.id;
          return (
            <li key={tool.id}>
              <button
                onClick={() => setCurrentPage(tool.id)}
                className={`flex items-center w-full p-4 text-left transition-all duration-200 ease-in-out ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-300 border-r-4 border-cyan-400'
                    : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
                }`}
              >
                <span className="shrink-0">{tool.icon}</span>
                <span className="ml-4 hidden md:inline">{tool.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="p-4 border-t border-cyan-500/20 text-xs text-gray-500 hidden md:block">
        <p>&copy; 2024 QuantumVision Labs</p>
        <p>Version 1.0.0</p>
      </div>
    </nav>
  );
};

