
import React, { useState } from 'react';
import { ToolPage } from '../components/ToolPage';
import { GeneratedOutput } from '../components/GeneratedOutput';
import { OutputToolbar } from '../components/OutputToolbar';
import { generateWithConsciousComposition } from '../services/geminiService';
import type { Tool, PageId } from '../qv_types';

interface ConsciousCompositionEngineProps {
  tool: Tool;
  setCurrentPage: (page: PageId) => void;
}

const compositionRules = ['Rule of Thirds', 'Golden Ratio', 'Centered Composition', 'Leading Lines', 'Symmetrical Balance'];

export const ConsciousCompositionEngine: React.FC<ConsciousCompositionEngineProps> = ({ tool, setCurrentPage }) => {
  const [elements, setElements] = useState<string>('A lone tree, a full moon, a winding path');
  const [rule, setRule] = useState<string>(compositionRules[0]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [image, setImage] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!elements || !rule) {
      setError('Please provide scene elements and a composition rule.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setImage(null);
    try {
      const result = await generateWithConsciousComposition(elements, rule);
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
          <h3 className="text-xl font-semibold text-cyan-300">Scene Elements</h3>
          <textarea
            value={elements}
            onChange={(e) => setElements(e.target.value)}
            placeholder="List the key objects in your scene, separated by commas..."
            className="w-full h-24 p-3 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-shadow"
          />

          <h3 className="text-xl font-semibold text-cyan-300">Composition Rule</h3>
          <div className="grid grid-cols-2 gap-2">
            {compositionRules.map(r => (
              <button
                key={r}
                onClick={() => setRule(r)}
                className={`p-3 rounded-md text-center transition-all duration-200 border-2 text-sm ${
                  rule === r
                    ? 'bg-cyan-500/30 border-cyan-400 text-white'
                    : 'bg-gray-800 border-gray-600 hover:border-cyan-500'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron mt-4"
          >
            {isLoading ? 'Composing...' : 'Generate Composition'}
          </button>
        </div>
        <div className="lg:w-2/3">
           <GeneratedOutput isLoading={isLoading} error={error} images={image ? [image] : undefined} />
           {!isLoading && !error && image && (
            <OutputToolbar
              imageUrls={[image]}
              prompt={`Elements: ${elements} | Rule: ${rule}`}
              toolId={tool.id}
              settings={{ elements, rule }}
              onNavigate={setCurrentPage}
            />
           )}
        </div>
      </div>
    </ToolPage>
  );
};
