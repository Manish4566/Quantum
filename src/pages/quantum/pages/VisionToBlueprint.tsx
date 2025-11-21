
import React, { useState } from 'react';
import { ToolPage } from '../components/ToolPage';
import { AnalysisOutput } from '../components/AnalysisOutput';
import { ImageUploader } from '../components/ImageUploader';
import { generateBlueprint } from '../services/geminiService';
import type { Tool } from '../qv_types';

interface VisionToBlueprintProps {
  tool: Tool;
}

export const VisionToBlueprint: React.FC<VisionToBlueprintProps> = ({ tool }) => {
  const [image, setImage] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ analysis: any; blueprintUrl: string } | null>(null);

  const handleGenerate = async () => {
    if (!image) {
      setError('Please upload an image to convert.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await generateBlueprint(image);
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ToolPage tool={tool}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <ImageUploader onFileChange={setImage} label="Upload Room or Object Photo" id="blueprint-upload" />
          <button
            onClick={handleGenerate}
            disabled={isLoading || !image}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
          >
            {isLoading ? 'Sketching...' : 'Generate Blueprint'}
          </button>
        </div>
        <div>
          <AnalysisOutput 
            isLoading={isLoading} 
            error={error} 
            data={result?.analysis} 
            images={result?.blueprintUrl ? [result.blueprintUrl] : undefined}
            title="Architectural Analysis" 
          />
        </div>
      </div>
    </ToolPage>
  );
};

