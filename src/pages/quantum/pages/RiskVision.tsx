
import React, { useState } from 'react';
import { ToolPage } from '../components/ToolPage';
import { AnalysisOutput } from '../components/AnalysisOutput';
import { ImageUploader } from '../components/ImageUploader';
import { detectRisk } from '../services/geminiService';
import type { Tool } from '../qv_types';

interface RiskVisionProps {
  tool: Tool;
}

export const RiskVision: React.FC<RiskVisionProps> = ({ tool }) => {
  const [image, setImage] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<any>(null);

  const handleGenerate = async () => {
    if (!image) {
      setError('Please upload an image to analyze.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysis(null);
    try {
      const result = await detectRisk(image);
      setAnalysis(result);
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
          <div className="bg-yellow-900/30 border border-yellow-500/50 text-yellow-300 p-3 rounded-md text-sm">
            <strong>Disclaimer:</strong> This tool is for informational purposes only and is not a substitute for professional safety assessment. It does not perform personal identification.
          </div>
          <ImageUploader onFileChange={setImage} label="Upload Scene for Risk Analysis" id="risk-upload" />
          <button
            onClick={handleGenerate}
            disabled={isLoading || !image}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
          >
            {isLoading ? 'Inspecting...' : 'Detect Risk'}
          </button>
        </div>
        <div>
          <AnalysisOutput isLoading={isLoading} error={error} data={analysis} title="Safety Inspection Report" />
        </div>
      </div>
    </ToolPage>
  );
};

