
import React, { useState, useRef } from 'react';
import { ToolPage } from '../components/ToolPage';
import { GeneratedOutput } from '../components/GeneratedOutput';
import { OutputToolbar } from '../components/OutputToolbar';
import { generateHybridReality } from '../services/geminiService';
import type { Tool, PageId } from '../qv_types';

interface MultiRealityHybridizerProps {
  tool: Tool;
  setCurrentPage: (page: PageId) => void;
}

const ImageUploadBox: React.FC<{file: File | null; onFileChange: (file: File) => void; id: string; label: string}> = ({ file, onFileChange, id, label }) => {
    const inputRef = useRef<HTMLInputElement>(null);

    return (
        <div 
            className="w-full h-48 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-cyan-500 transition-colors bg-gray-800/50"
            onClick={() => inputRef.current?.click()}
        >
            <input
                id={id}
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files && onFileChange(e.target.files[0])}
            />
            {file ? (
                <img src={URL.createObjectURL(file)} alt="Preview" className="max-h-full max-w-full rounded-md object-contain" />
            ) : (
                <div className="text-center text-gray-400">
                    <p>{label}</p>
                    <p className="text-sm">Click to upload</p>
                </div>
            )}
        </div>
    );
};


export const MultiRealityHybridizer: React.FC<MultiRealityHybridizerProps> = ({ tool, setCurrentPage }) => {
  const [file1, setFile1] = useState<File | null>(null);
  const [file2, setFile2] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [image, setImage] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!file1 || !file2) {
      setError('Please upload two images to hybridize.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setImage(null);
    try {
      const result = await generateHybridReality(file1, file2);
      setImage(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const prompt = `Hybrid of ${file1?.name || 'Reality A'} and ${file2?.name || 'Reality B'}`;

  return (
    <ToolPage tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ImageUploadBox file={file1} onFileChange={setFile1} id="file1" label="Upload Reality A" />
            <ImageUploadBox file={file2} onFileChange={setFile2} id="file2" label="Upload Reality B" />
        </div>
        <button
            onClick={handleGenerate}
            disabled={isLoading || !file1 || !file2}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
        >
            {isLoading ? 'Fusing Realities...' : 'Hybridize'}
        </button>
        <GeneratedOutput isLoading={isLoading} error={error} images={image ? [image] : undefined} />
        {!isLoading && !error && image && (
            <OutputToolbar
              imageUrls={[image]}
              prompt={prompt}
              toolId={tool.id}
              settings={{}}
              onNavigate={setCurrentPage}
            />
        )}
      </div>
    </ToolPage>
  );
};
