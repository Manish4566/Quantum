
import React, { useState } from 'react';
import { ToolPage } from '../components/ToolPage';
import { AnalysisOutput } from '../components/AnalysisOutput';
import { ImageUploader } from '../components/ImageUploader';
import { generateCodeFromVision } from '../services/geminiService';
import type { Tool } from '../qv_types';

type Framework = 'React' | 'HTML/CSS' | 'Flutter';

interface VisionCodeGeneratorProps {
  tool: Tool;
}

export const VisionCodeGenerator: React.FC<VisionCodeGeneratorProps> = ({ tool }) => {
  const [image, setImage] = useState<File | null>(null);
  const [framework, setFramework] = useState<Framework>('React');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!image) {
      setError('Please upload a UI screenshot.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setCode(null);
    try {
      const result = await generateCodeFromVision(image, framework);
      setCode(result);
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
          <ImageUploader onFileChange={setImage} label="Upload UI Screenshot" id="code-upload" />
          <h3 className="text-xl font-semibold text-cyan-300">Select Framework</h3>
          <div className="flex gap-2">
            {(['React', 'HTML/CSS', 'Flutter'] as Framework[]).map(f => (
              <button
                key={f}
                onClick={() => setFramework(f)}
                className={`flex-1 p-3 rounded-md text-center transition-all duration-200 border-2 ${
                  framework === f
                    ? 'bg-cyan-500/30 border-cyan-400 text-white'
                    : 'bg-gray-800 border-gray-600 hover:border-cyan-500'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <button
            onClick={handleGenerate}
            disabled={isLoading || !image}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
          >
            {isLoading ? 'Generating Code...' : `Generate ${framework} Code`}
          </button>
        </div>
        <div>
          <AnalysisOutput isLoading={isLoading} error={error} data={code ? { generated_code: code } : null} title="Generated Code" />
        </div>
      </div>
    </ToolPage>
  );
};

