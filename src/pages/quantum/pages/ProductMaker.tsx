
import React, { useState } from 'react';
import { ToolPage } from '../components/ToolPage';
import { GeneratedOutput } from '../components/GeneratedOutput';
import { ImageUploader } from '../components/ImageUploader';
import { createProductMockups } from '../services/geminiService';
import type { Tool } from '../qv_types';

interface ProductMakerProps {
  tool: Tool;
}

export const ProductMaker: React.FC<ProductMakerProps> = ({ tool }) => {
  const [image, setImage] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [mockups, setMockups] = useState<string[] | null>(null);

  const handleGenerate = async () => {
    if (!image) {
      setError('Please upload an image of a product.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setMockups(null);
    try {
      const result = await createProductMockups(image);
      setMockups(result);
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
          <ImageUploader onFileChange={setImage} label="Upload a Product Photo" id="product-upload" />
          <button
            onClick={handleGenerate}
            disabled={isLoading || !image}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
          >
            {isLoading ? 'Generating Assets...' : 'Create Product Mockups'}
          </button>
        </div>
        <div>
          <GeneratedOutput isLoading={isLoading} error={error} images={mockups ?? undefined} />
        </div>
      </div>
    </ToolPage>
  );
};

