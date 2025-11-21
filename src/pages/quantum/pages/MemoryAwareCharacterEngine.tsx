
import React, { useState, useRef } from 'react';
import { ToolPage } from '../components/ToolPage';
import { GeneratedOutput } from '../components/GeneratedOutput';
import { OutputToolbar } from '../components/OutputToolbar';
import { generateWithMemoryAwareCharacter } from '../services/geminiService';
import type { Tool, PageId } from '../qv_types';

interface MemoryAwareCharacterEngineProps {
  tool: Tool;
  setCurrentPage: (page: PageId) => void;
}

const ImageUploadBox: React.FC<{file: File | null; onFileChange: (file: File) => void;}> = ({ file, onFileChange }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    return (
        <div 
            className="w-full h-40 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-cyan-500 transition-colors bg-gray-800/50"
            onClick={() => inputRef.current?.click()}
        >
            <input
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
                    <p>Upload Reference Image</p>
                    <p className="text-sm">(Optional, for better consistency)</p>
                </div>
            )}
        </div>
    );
};

export const MemoryAwareCharacterEngine: React.FC<MemoryAwareCharacterEngineProps> = ({ tool, setCurrentPage }) => {
  const [character, setCharacter] = useState<string>('A stoic female cyborg knight, silver hair, glowing blue cybernetics');
  const [scene, setScene] = useState<string>('Standing on a rainy rooftop overlooking a futuristic city');
  const [refImage, setRefImage] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [image, setImage] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!character || !scene) {
      setError('Please provide both a character and scene description.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setImage(null);
    try {
      const result = await generateWithMemoryAwareCharacter(character, scene, refImage || undefined);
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
            <h3 className="text-xl font-semibold text-cyan-300">Define Character</h3>
             <textarea
                value={character}
                onChange={(e) => setCharacter(e.target.value)}
                placeholder="Describe your character's appearance..."
                className="w-full h-24 p-3 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-shadow"
            />
            <ImageUploadBox file={refImage} onFileChange={setRefImage} />
            <h3 className="text-xl font-semibold text-cyan-300">Define Scene</h3>
            <textarea
                value={scene}
                onChange={(e) => setScene(e.target.value)}
                placeholder="Describe the scene..."
                className="w-full h-24 p-3 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-shadow"
            />
            <button
                onClick={handleGenerate}
                disabled={isLoading}
                className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
            >
                {isLoading ? 'Generating...' : 'Generate Scene'}
            </button>
        </div>
        <div className="lg:w-2/3">
           <GeneratedOutput isLoading={isLoading} error={error} images={image ? [image] : undefined} />
           {!isLoading && !error && image && (
            <OutputToolbar
              imageUrls={[image]}
              prompt={`${character} in ${scene}`}
              toolId={tool.id}
              settings={{ character, scene }}
              onNavigate={setCurrentPage}
            />
           )}
        </div>
      </div>
    </ToolPage>
  );
};
