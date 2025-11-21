
import React, { useState } from 'react';
import { ToolPage } from '../components/ToolPage';
import { GeneratedOutput } from '../components/GeneratedOutput';
import { ImageUploader } from '../components/ImageUploader';
import { OutputToolbar } from '../components/OutputToolbar';
import { rebuildScene } from '../services/geminiService';
import type { Tool, PageId } from '../qv_types';

interface SceneRebuildProps {
  tool: Tool;
  setCurrentPage: (page: PageId) => void;
}

export const SceneRebuild: React.FC<SceneRebuildProps> = ({ tool, setCurrentPage }) => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [outputImage, setOutputImage] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!imageFile) {
      setError('Please upload an image to rebuild.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setOutputImage(null);
    try {
      const result = await rebuildScene(imageFile);
      setOutputImage(result);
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
          <ImageUploader onFileChange={setImageFile} label="Upload Damaged/Old Photo" id="rebuild-upload" />
          <button
            onClick={handleGenerate}
            disabled={isLoading || !imageFile}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
          >
            {isLoading ? 'Rebuilding...' : 'Rebuild Scene'}
          </button>
        </div>
        <div>
          <GeneratedOutput isLoading={isLoading} error={error} images={outputImage ? [outputImage] : undefined} />
          {!isLoading && !error && outputImage && (
            <OutputToolbar
              imageUrls={[outputImage]}
              prompt="Restored Image"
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

