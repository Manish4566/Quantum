
import React, { useState } from 'react';
import { ToolPage } from '../components/ToolPage';
import { GeneratedOutput } from '../components/GeneratedOutput';
import { OutputToolbar } from '../components/OutputToolbar';
import { generateQuantumShifts } from '../services/geminiService';
import type { Tool, PageId } from '../qv_types';

interface QuantumShiftProps {
  tool: Tool;
  setCurrentPage: (page: PageId) => void;
}

export const QuantumShift: React.FC<QuantumShiftProps> = ({ tool, setCurrentPage }) => {
  const [prompt, setPrompt] = useState<string>('A lone lighthouse on a stormy coast');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [images, setImages] = useState<string[] | undefined>(undefined);

  const handleGenerate = async () => {
    if (!prompt) {
      setError('Please enter a base reality prompt.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setImages(undefined);
    try {
      const result = await generateQuantumShifts(prompt, 10);
      setImages(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ToolPage tool={tool}>
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-cyan-300">Enter a Base Reality Prompt</h3>
        <div className="flex gap-4">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A knight facing a dragon..."
            className="flex-grow p-3 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-shadow"
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
          >
            {isLoading ? 'Shifting...' : 'Generate Universes'}
          </button>
        </div>
        <GeneratedOutput isLoading={isLoading} error={error} images={images} />
        {!isLoading && !error && images && images.length > 0 && (
            <OutputToolbar
              imageUrls={images}
              prompt={prompt}
              toolId={tool.id}
              settings={{}}
              onNavigate={setCurrentPage}
            />
        )}
      </div>
    </ToolPage>
  );
};
