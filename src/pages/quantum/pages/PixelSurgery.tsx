
import React, { useState, useRef, useEffect } from 'react';
import { ToolPage } from '../components/ToolPage';
import { GeneratedOutput } from '../components/GeneratedOutput';
import { OutputToolbar } from '../components/OutputToolbar';
import { editWithPixelSurgery } from '../services/geminiService';
import type { Tool, PageId } from '../qv_types';

interface PixelSurgeryProps {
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
                    <p className="text-lg font-semibold">Upload Image to Edit</p>
                    <p className="text-sm">Click here or drag & drop</p>
                </div>
            )}
        </div>
    );
};

export const PixelSurgery: React.FC<PixelSurgeryProps> = ({ tool, setCurrentPage }) => {
  const [baseImageFile, setBaseImageFile] = useState<File | null>(null);
  const [baseImageUrl, setBaseImageUrl] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('Remove the car on the left');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const urlToEdit = sessionStorage.getItem('imageToEdit');
    if (urlToEdit) {
      setBaseImageUrl(urlToEdit);
      sessionStorage.removeItem('imageToEdit');
    }
  }, []);

  const handleFileChange = (file: File) => {
    setBaseImageFile(file);
    setBaseImageUrl(URL.createObjectURL(file));
    setEditedImage(null);
  };

  const handleGenerate = async () => {
    const imageSource = baseImageFile || baseImageUrl;
    if (!imageSource) {
      setError('Please upload an image to edit.');
      return;
    }
    if (!prompt) {
        setError('Please enter editing instructions.');
        return;
    }
    setIsLoading(true);
    setError(null);
    setEditedImage(null);
    try {
      const result = await editWithPixelSurgery(imageSource, prompt);
      setEditedImage(result);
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
            <h3 className="text-xl font-semibold text-cyan-300">Editing Instructions</h3>
            <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., Change the building color to pastel blue..."
                className="w-full h-24 p-3 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-shadow"
            />
            <button
                onClick={handleGenerate}
                disabled={isLoading || !baseImageUrl}
                className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
            >
                {isLoading ? 'Performing Surgery...' : 'Apply Edits'}
            </button>
        </div>
        <div>
            <GeneratedOutput isLoading={isLoading} error={error} images={editedImage ? [editedImage] : undefined} />
            {!isLoading && !error && editedImage && (
                <OutputToolbar
                imageUrls={[editedImage]}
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
