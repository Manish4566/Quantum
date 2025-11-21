
import React, { useState } from 'react';
import { ToolPage } from '../components/ToolPage';
import { GeneratedOutput } from '../components/GeneratedOutput';
import { OutputToolbar } from '../components/OutputToolbar';
import { generateReality } from '../services/geminiService';
import type { Tool, PageId } from '../qv_types';

interface RealityFabricatorProps {
  tool: Tool;
  setCurrentPage: (page: PageId) => void;
}

export const RealityFabricator: React.FC<RealityFabricatorProps> = ({ tool, setCurrentPage }) => {
  const [prompt, setPrompt] = useState<string>('A world where gravity is liquid');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ description: string; imageUrl: string } | null>(null);

  const handleGenerate = async () => {
    if (!prompt) {
      setError('Please enter a world concept.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await generateReality(prompt);
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ToolPage tool={tool}>
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-cyan-300">Enter a Core World Concept</h3>
        <div className="flex gap-4">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A world where memories can be physically traded..."
            className="flex-grow p-3 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-shadow"
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
          >
            {isLoading ? 'Fabricating...' : 'Generate'}
          </button>
        </div>
        
        {result && !isLoading && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fadeIn">
            <div className="bg-gray-900/50 border border-cyan-500/20 rounded-lg p-4">
              <h4 className="font-orbitron text-cyan-400 text-lg mb-2">Fabricated Reality Codex</h4>
              <p className="text-gray-300 whitespace-pre-wrap font-mono text-sm">{result.description}</p>
            </div>
             <div>
                <img src={result.imageUrl} alt="Fabricated Reality" className="rounded-lg shadow-lg shadow-cyan-500/20 w-full object-cover" />
                <OutputToolbar
                    imageUrls={[result.imageUrl]}
                    prompt={prompt}
                    toolId={tool.id}
                    settings={{ description: result.description }}
                    onNavigate={setCurrentPage}
                />
             </div>
          </div>
        )}

        {(isLoading || error) && <GeneratedOutput isLoading={isLoading} error={error} />}

      </div>
    </ToolPage>
  );
};
