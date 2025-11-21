
import React, { useState, useEffect } from 'react';
import { ToolPage } from '../components/ToolPage';
import { GeneratedOutput } from '../components/GeneratedOutput';
import { OutputToolbar } from '../components/OutputToolbar';
import { analyzeAndGenerateWithPersonality } from '../services/geminiService';
import type { Tool, PageId } from '../qv_types';

interface PersonalityArtProps {
  tool: Tool;
  setCurrentPage: (page: PageId) => void;
}

export const PersonalityArt: React.FC<PersonalityArtProps> = ({ tool, setCurrentPage }) => {
  const [promptHistory, setPromptHistory] = useState<string[]>([]);
  const [newPrompt, setNewPrompt] = useState<string>('A city floating in the clouds');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ apc: string; imageUrl: string } | null>(null);

  useEffect(() => {
    const storedHistory = localStorage.getItem('quantum_vision_history');
    if (storedHistory) {
      setPromptHistory(JSON.parse(storedHistory));
    } else {
        const defaultHistory = ['cyberpunk neon city', 'ancient magical forest', 'bioluminescent deep sea creatures', 'a lone astronaut on mars'];
        setPromptHistory(defaultHistory);
        localStorage.setItem('quantum_vision_history', JSON.stringify(defaultHistory));
    }
  }, []);

  const handleGenerate = async () => {
    if (!newPrompt) {
      setError('Please enter a new prompt.');
      return;
    }
    if(promptHistory.length < 3) {
      setError('Generate more images in other tools to build up your personality profile.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await analyzeAndGenerateWithPersonality(promptHistory, newPrompt);
      setResult(res);
      
      const updatedHistory = [...promptHistory, newPrompt];
      setPromptHistory(updatedHistory);
      localStorage.setItem('quantum_vision_history', JSON.stringify(updatedHistory));

    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ToolPage tool={tool}>
      <div className="space-y-4">
        <div className="bg-gray-800/50 p-4 rounded-lg border border-cyan-500/20">
            <h3 className="text-lg font-semibold text-cyan-300">Your Current Art Profile</h3>
            <p className="text-sm text-gray-400">Based on your activity across QuantumVision. The more you create, the more refined it becomes.</p>
            <p className="mt-2 text-cyan-400 font-mono text-sm truncate">
                {promptHistory.join(' / ')}
            </p>
        </div>

        <h3 className="text-xl font-semibold text-cyan-300 pt-4">Generate with your Personal Style</h3>
        <div className="flex gap-4">
          <input
            type="text"
            value={newPrompt}
            onChange={(e) => setNewPrompt(e.target.value)}
            placeholder="Enter a new prompt..."
            className="flex-grow p-3 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-shadow"
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
          >
            {isLoading ? 'Analyzing...' : 'Generate'}
          </button>
        </div>

        {result && !isLoading && (
            <div className="text-center mt-4 p-4 bg-gray-900/50 rounded-lg">
                <p className="text-gray-400">Generated with your Art Personality Code:</p>
                <p className="text-xl text-cyan-300 font-orbitron">{result.apc}</p>
            </div>
        )}

        <GeneratedOutput isLoading={isLoading} error={error} images={result ? [result.imageUrl] : undefined} />
        {!isLoading && !error && result && (
            <OutputToolbar
              imageUrls={[result.imageUrl]}
              prompt={newPrompt}
              toolId={tool.id}
              settings={{ apc: result.apc }}
              onNavigate={setCurrentPage}
            />
        )}
      </div>
    </ToolPage>
  );
};
