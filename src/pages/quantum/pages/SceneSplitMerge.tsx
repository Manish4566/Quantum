
import React, { useState } from 'react';
import { ToolPage } from '../components/ToolPage';
import { GeneratedOutput } from '../components/GeneratedOutput';
import { ImageUploader } from '../components/ImageUploader';
import { OutputToolbar } from '../components/OutputToolbar';
import { splitAndMerge } from '../services/geminiService';
import type { Tool, PageId } from '../qv_types';

interface SceneSplitMergeProps {
  tool: Tool;
  setCurrentPage: (page: PageId) => void;
}

export const SceneSplitMerge: React.FC<SceneSplitMergeProps> = ({ tool, setCurrentPage }) => {
  const [subjectImage, setSubjectImage] = useState<File | null>(null);
  const [backgroundImage, setBackgroundImage] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [outputImage, setOutputImage] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!subjectImage || !backgroundImage) {
      setError('Please upload both a subject and a background image.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setOutputImage(null);
    try {
      const result = await splitAndMerge(subjectImage, backgroundImage);
      setOutputImage(result);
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
          <ImageUploader onFileChange={setSubjectImage} label="Upload Subject Image" id="subject-upload" />
          <ImageUploader onFileChange={setBackgroundImage} label="Upload Background Image" id="background-upload" />
        </div>
        <button
          onClick={handleGenerate}
          disabled={isLoading || !subjectImage || !backgroundImage}
          className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
        >
          {isLoading ? 'Merging...' : 'Split & Merge'}
        </button>
        <GeneratedOutput isLoading={isLoading} error={error} images={outputImage ? [outputImage] : undefined} />
        {!isLoading && !error && outputImage && (
            <OutputToolbar
              imageUrls={[outputImage]}
              prompt="Merged Scene"
              toolId={tool.id}
              settings={{}}
              onNavigate={setCurrentPage}
            />
        )}
      </div>
    </ToolPage>
  );
};

