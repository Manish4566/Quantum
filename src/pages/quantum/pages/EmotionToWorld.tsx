
import React, { useState } from 'react';
import { ToolPage } from '../components/ToolPage';
import { GeneratedOutput } from '../components/GeneratedOutput';
import { OutputToolbar } from '../components/OutputToolbar';
import { generateWithEmotion } from '../services/geminiService';
import type { Tool, PageId } from '../qv_types';

interface EmotionToWorldProps {
  tool: Tool;
  setCurrentPage: (page: PageId) => void;
}

const emotions = ['Joy', 'Serenity', 'Melancholy', 'Awe', 'Nostalgia', 'Courage', 'Loneliness', 'Hope'];

export const EmotionToWorld: React.FC<EmotionToWorldProps> = ({ tool, setCurrentPage }) => {
  const [selectedEmotion, setSelectedEmotion] = useState<string>('Serenity');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [image, setImage] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!selectedEmotion) {
      setError('Please select an emotion.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setImage(null);
    try {
      const result = await generateWithEmotion(selectedEmotion);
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
          <h3 className="text-xl font-semibold text-cyan-300">Select an Emotion</h3>
          <div className="grid grid-cols-2 gap-2">
            {emotions.map(emotion => (
              <button
                key={emotion}
                onClick={() => setSelectedEmotion(emotion)}
                className={`p-3 rounded-md text-center transition-all duration-200 border-2 ${
                  selectedEmotion === emotion
                    ? 'bg-cyan-500/30 border-cyan-400 text-white'
                    : 'bg-gray-800 border-gray-600 hover:border-cyan-500'
                }`}
              >
                {emotion}
              </button>
            ))}
          </div>
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron mt-4"
          >
            {isLoading ? 'Creating...' : `Generate World of ${selectedEmotion}`}
          </button>
        </div>
        <div className="lg:w-2/3">
           <GeneratedOutput isLoading={isLoading} error={error} images={image ? [image] : undefined} />
           {!isLoading && !error && image && (
            <OutputToolbar
              imageUrls={[image]}
              prompt={selectedEmotion}
              toolId={tool.id}
              settings={{ emotion: selectedEmotion }}
              onNavigate={setCurrentPage}
            />
           )}
        </div>
      </div>
    </ToolPage>
  );
};
