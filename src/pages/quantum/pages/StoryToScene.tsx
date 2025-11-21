
import React, { useState } from 'react';
import { ToolPage } from '../components/ToolPage';
import { GeneratedOutput } from '../components/GeneratedOutput';
import { OutputToolbar } from '../components/OutputToolbar';
import { generateStoryToScene } from '../services/geminiService';
import type { Tool, PageId } from '../qv_types';

interface StoryToSceneProps {
  tool: Tool;
  setCurrentPage: (page: PageId) => void;
}

export const StoryToScene: React.FC<StoryToSceneProps> = ({ tool, setCurrentPage }) => {
  const [story, setStory] = useState<string>('A lone explorer discovers a hidden, glowing cave behind a waterfall. Inside, ancient crystals hum with a mysterious energy, casting dancing shadows on the walls.');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [images, setImages] = useState<string[] | null>(null);

  const handleGenerate = async () => {
    if (!story) {
      setError('Please enter a story.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setImages(null);
    try {
      const result = await generateStoryToScene(story);
      setImages(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ToolPage tool={tool}>
      <div className="flex flex-col">
        <div className="w-full space-y-4">
          <h3 className="text-xl font-semibold text-cyan-300">Paste Your Story</h3>
          <textarea
            value={story}
            onChange={(e) => setStory(e.target.value)}
            placeholder="Enter a short story, and the AI will illustrate its key scenes..."
            className="w-full h-48 p-3 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-shadow"
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full max-w-xs mx-auto block bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
          >
            {isLoading ? 'Illustrating...' : 'Generate Scenes'}
          </button>
        </div>
        <div className="w-full mt-4">
           <GeneratedOutput isLoading={isLoading} error={error} images={images ?? undefined} />
           {!isLoading && !error && images && images.length > 0 && (
            <OutputToolbar
              imageUrls={images}
              prompt={story.substring(0, 100) + '...'}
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
