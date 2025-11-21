
import React, { useState } from 'react';
import { ToolPage } from '../components/ToolPage';
import { GeneratedOutput } from '../components/GeneratedOutput';
import { ImageUploader } from '../components/ImageUploader';
import { OutputToolbar } from '../components/OutputToolbar';
import { transferStyle } from '../services/geminiService';
import type { Tool, PageId } from '../qv_types';

interface HyperStyleTransferProps {
  tool: Tool;
  setCurrentPage: (page: PageId) => void;
}

const styles = ['Anime', 'Cyberpunk', 'Cinematic', 'Watercolor', 'Cartoon', 'Neon'];

export const HyperStyleTransfer: React.FC<HyperStyleTransferProps> = ({ tool, setCurrentPage }) => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string>(styles[0]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [outputImage, setOutputImage] = useState<string | null>(null);

  const handleGenerate = async (style: string) => {
    if (!imageFile) {
      setError('Please upload an image first.');
      return;
    }
    setSelectedStyle(style);
    setIsLoading(true);
    setError(null);
    setOutputImage(null);
    try {
      const result = await transferStyle(imageFile, style);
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
          <ImageUploader onFileChange={setImageFile} label="Upload Image to Style" id="style-upload" />
          <h3 className="text-xl font-semibold text-cyan-300">Select a Style</h3>
          <div className="grid grid-cols-3 gap-2">
            {styles.map(s => (
              <button
                key={s}
                onClick={() => handleGenerate(s)}
                disabled={isLoading || !imageFile}
                className="p-3 bg-gray-800 border-gray-600 rounded-md hover:bg-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm text-center"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div>
          <GeneratedOutput 
            isLoading={isLoading} 
            error={error} 
            images={outputImage ? [outputImage] : undefined} 
            loadingMessage={`Applying ${selectedStyle} style...`}
          />
          {!isLoading && !error && outputImage && (
            <OutputToolbar
              imageUrls={[outputImage]}
              prompt={`Image stylized with ${selectedStyle}`}
              toolId={tool.id}
              settings={{ style: selectedStyle }}
              onNavigate={setCurrentPage}
            />
          )}
        </div>
      </div>
    </ToolPage>
  );
};

