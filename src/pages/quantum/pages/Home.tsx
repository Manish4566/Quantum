

import React from 'react';
import { TOOLS, TOOL_ORDER } from '../qv_constants';
import type { PageId } from '../qv_types';

interface HomeProps {
    setCurrentPage: (page: PageId) => void;
}

export const Home: React.FC<HomeProps> = ({ setCurrentPage }) => {
    return (
        <div className="h-full flex flex-col animate-fadeIn">
            <header className="text-center mb-10">
                <h1 className="text-5xl font-bold text-cyan-400 font-orbitron tracking-wider">QuantumVision AI</h1>
                <p className="mt-4 text-lg text-gray-300 max-w-3xl mx-auto">
                    The next-generation AI image suite. Transcend reality and create with tools from the future. Select a module below to begin.
                </p>
            </header>

            <div className="flex-1 overflow-y-auto p-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {TOOL_ORDER.filter(id => id !== 'Home').map((toolId) => {
                        const tool = TOOLS[toolId];
                        if (!tool) return null;
                        return (
                            <div
                                key={tool.id}
                                onClick={() => setCurrentPage(tool.id)}
                                className="bg-gray-800/50 border border-cyan-500/20 rounded-lg p-6 flex flex-col items-start hover:bg-cyan-500/10 hover:border-cyan-400 transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
                            >
                                <div className="flex items-center space-x-4 mb-3">
                                    <div className="text-cyan-400">{React.cloneElement(tool.icon as React.ReactElement, { className: 'w-7 h-7' })}</div>
                                    <h3 className="text-xl font-bold text-white font-orbitron">{tool.name}</h3>
                                </div>
                                <p className="text-gray-400 text-sm flex-1">{tool.description}</p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

