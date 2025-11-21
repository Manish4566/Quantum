
import React, { useState } from 'react';
import { ToolPage } from '../components/ToolPage';
import { AnalysisOutput } from '../components/AnalysisOutput';
import { ImageUploader } from '../components/ImageUploader';
import { analyzeObjectMemory } from '../services/geminiService';
import type { Tool } from '../qv_types';

interface ObjectMemoryProps {
  tool: Tool;
}

export const ObjectMemory: React.FC<ObjectMemoryProps> = ({ tool }) => {
  const [image1, setImage1] = useState<File | null>(null);
  const [image2, setImage2] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<any>(null);

  const handleGenerate = async () => {
    if (!image1 || !image2) {
      setError('Please upload both a "before" and "after" image.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysis(null);
    try {
      const result = await analyzeObjectMemory(image1, image2);
      setAnalysis(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ToolPage tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ImageUploader onFileChange={setImage1} label="Upload 'Before' Image" id="before-upload" />
          <ImageUploader onFileChange={setImage2} label="Upload 'After' Image" id="after-upload" />
        </div>
        <button
          onClick={handleGenerate}
          disabled={isLoading || !image1 || !image2}
          className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
        >
          {isLoading ? 'Comparing...' : 'Find Differences'}
        </button>
        <AnalysisOutput isLoading={isLoading} error={error} data={analysis} title="Scene Difference Report" />
      </div>
    </ToolPage>
  );
};

