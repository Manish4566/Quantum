
import React, { useState, useRef } from 'react';
import { ToolPage } from '../components/ToolPage';
import { GeneratedOutput } from '../components/GeneratedOutput';
import { OutputToolbar } from '../components/OutputToolbar';
import { generateRealitySwitch } from '../services/geminiService';
import type { Tool, PageId } from '../qv_types';

interface RealitySwitchProps {
  tool: Tool;
  setCurrentPage: (page: PageId) => void;
}

const ImageUploadBox: React.FC<{imageUrl: string | null; onFileChange: (file: File) => void;}> = ({ imageUrl, onFileChange }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    return (
        <div 
            className="w-full h-64 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-cyan-500 transition-colors bg-gray-800/50"
            onClick={() => inputRef.current?.click()}
        >
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files && onFileChange(e.target.files[0])}
            />
            {imageUrl ? (
                <img src={imageUrl} alt="Preview" className="max-h-full max-w-full rounded-md object-contain" />
            ) : (
                <div className="text-center text-gray-400">
                    <p className="text-lg font-semibold">Upload Image</p>
                    <p className="text-sm">Click here to upload the base reality</p>
                </div>
            )}
        </div>
    );
};

const switches = ['Turn day to night', 'Turn sunny to rainy', 'Make it look like cyberpunk', 'Change the season to winter', 'Transform to a vintage 1990s look'];

export const RealitySwitch: React.FC<RealitySwitchProps> = ({ tool, setCurrentPage }) => {
  const [baseImageFile, setBaseImageFile] = useState<File | null>(null);
  const [baseImageUrl, setBaseImageUrl] = useState<string | null>(null);
  const [switchedImage, setSwitchedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>(switches[0]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (file: File) => {
    setBaseImageFile(file);
    setBaseImageUrl(URL.createObjectURL(file));
    setSwitchedImage(null);
  };

  const handleGenerate = async (p: string) => {
    setPrompt(p);
    const imageSource = baseImageFile || baseImageUrl;
    if (!imageSource) {
      setError('Please upload an image first.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setSwitchedImage(null);
    try {
      const result = await generateRealitySwitch(imageSource, p);
      setSwitchedImage(result);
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
            <ImageUploadBox imageUrl={baseImageUrl} onFileChange={handleFileChange} />
             <h3 className="text-xl font-semibold text-cyan-300">Select a Reality Switch</h3>
            <div className="grid grid-cols-2 gap-2">
                {switches.map(s => (
                    <button key={s} onClick={() => handleGenerate(s)} disabled={isLoading || !baseImageUrl} className="p-3 bg-gray-800 border-gray-600 rounded-md hover:bg-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm text-center">
                        {s}
                    </button>
                ))}
            </div>
        </div>
        <div>
            <GeneratedOutput isLoading={isLoading} error={error} images={switchedImage ? [switchedImage] : undefined} />
            {!isLoading && !error && switchedImage && (
                <OutputToolbar
                imageUrls={[switchedImage]}
                prompt={prompt}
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
