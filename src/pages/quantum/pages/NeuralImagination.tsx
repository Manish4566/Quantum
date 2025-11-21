
import React, { useState } from 'react';
import { ToolPage } from '../components/ToolPage';
import { GeneratedOutput } from '../components/GeneratedOutput';
import { OutputToolbar } from '../components/OutputToolbar';
import { generateWithNeuralImagination } from '../services/geminiService';
import type { Tool, PageId } from '../qv_types';

interface NeuralImaginationProps {
  tool: Tool;
  setCurrentPage: (page: PageId) => void;
}

export const NeuralImagination: React.FC<NeuralImaginationProps> = ({ tool, setCurrentPage }) => {
  const [prompt, setPrompt] = useState<string>('cosmic solitude');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [image, setImage] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt) {
      setError('Please enter a concept.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setImage(null);
    try {
      const result = await generateWithNeuralImagination(prompt);
      setImage(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ToolPage tool={tool}>
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="lg:w-1/3 space-y-4">
          <h3 className="text-xl font-semibold text-cyan-300">Enter a Vague Concept</h3>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., quiet thunder, joyful sorrow, the memory of a taste..."
            className="w-full h-32 p-3 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-shadow"
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
          >
            {isLoading ? 'Imagining...' : 'Generate'}
          </button>
        </div>
        <div className="lg:w-2/3">
           <GeneratedOutput isLoading={isLoading} error={error} images={image ? [image] : undefined} />
           {!isLoading && !error && image && (
            <OutputToolbar
              imageUrls={[image]}
              prompt={prompt}
              toolId={tool.id}
              settings={{}}
              onNavigate={setCurrentPage}
            />
           )}
        </div>
      </div>
    </ToolPage>
  );
};
