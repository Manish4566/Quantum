
import React, { useState } from 'react';
import { ToolPage } from '../components/ToolPage';
import { Loader } from '../components/Loader';
import { OutputToolbar } from '../components/OutputToolbar';
import { generateSceneExpansion } from '../services/geminiService';
import type { Tool, PageId } from '../qv_types';

interface SceneTeleporterProps {
  tool: Tool;
  setCurrentPage: (page: PageId) => void;
}

export const SceneTeleporter: React.FC<SceneTeleporterProps> = ({ tool, setCurrentPage }) => {
  const [prompt, setPrompt] = useState<string>('A small, cozy cabin in a snowy mountain landscape at night');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [images, setImages] = useState<{ center?: string; up?: string; down?: string; left?: string; right?: string }>({});

  // Fix: Moved function definition before its usage to prevent a runtime error.
  const generateImageWithPrompt = (p: string) => {
    // This is a simplified call; in a real app, this would call your geminiService
    // For this tool, we will use the 'up' expansion as the center for simplicity.
    return generateSceneExpansion(p, 'up');
  };

  const handleGenerate = async () => {
    if (!prompt) {
      setError('Please enter a scene prompt.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setImages({});
    try {
      // First, generate the center image with a standard prompt
      const centerImage = await generateImageWithPrompt(prompt);
      setImages({ center: centerImage });

      // Then, generate expansions
      const [up, down, left, right] = await Promise.all([
        generateSceneExpansion(prompt, 'up'),
        generateSceneExpansion(prompt, 'down'),
        generateSceneExpansion(prompt, 'left'),
        generateSceneExpansion(prompt, 'right'),
      ]);
      setImages({ center: centerImage, up, down, left, right });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ToolPage tool={tool}>
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-cyan-300">Enter a Scene to Explore</h3>
        <div className="flex gap-4">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A bustling market square in a fantasy city..."
            className="flex-grow p-3 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-shadow"
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
          >
            {isLoading ? 'Teleporting...' : 'Generate Scene'}
          </button>
        </div>
        
        <div className="mt-6 flex flex-col justify-center items-center">
        {isLoading && <Loader message="Generating 360° view..." />}
        {error && <div className="text-red-400">{error}</div>}
        {!isLoading && !error && images.center && (
          <>
            <div className="grid grid-cols-3 grid-rows-3 gap-1 w-full max-w-3xl aspect-[3/3]">
              <div className="col-start-2 row-start-1">{images.up && <img src={images.up} className="w-full h-full object-cover" alt="Up" />}</div>
              <div className="col-start-1 row-start-2">{images.left && <img src={images.left} className="w-full h-full object-cover" alt="Left" />}</div>
              <div className="col-start-2 row-start-2">{images.center && <img src={images.center} className="w-full h-full object-cover border-4 border-cyan-400" alt="Center" />}</div>
              <div className="col-start-3 row-start-2">{images.right && <img src={images.right} className="w-full h-full object-cover" alt="Right" />}</div>
              <div className="col-start-2 row-start-3">{images.down && <img src={images.down} className="w-full h-full object-cover" alt="Down" />}</div>
            </div>
            <OutputToolbar
                imageUrls={[images.center]}
                prompt={prompt}
                toolId={tool.id}
                settings={{}}
                onNavigate={setCurrentPage}
            />
          </>
        )}
        </div>
      </div>
    </ToolPage>
  );
};
