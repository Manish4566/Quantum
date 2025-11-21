
import React, { useState } from 'react';
import { ToolPage } from '../components/ToolPage';
import { AnalysisOutput } from '../components/AnalysisOutput';
import { ImageUploader } from '../components/ImageUploader';
import { detectFraud } from '../services/geminiService';
import type { Tool } from '../qv_types';

interface FraudDetectionProps {
  tool: Tool;
}

export const FraudDetection: React.FC<FraudDetectionProps> = ({ tool }) => {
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
      const result = await detectFraud(image);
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
          <ImageUploader onFileChange={setImage} label="Upload QR Code, Screenshot, or ID" id="fraud-upload" />
          <button
            onClick={handleGenerate}
            disabled={isLoading || !image}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
          >
            {isLoading ? 'Authenticating...' : 'Detect Fraud'}
          </button>
        </div>
        <div>
          <AnalysisOutput isLoading={isLoading} error={error} data={analysis} title="Authenticity Report" />
        </div>
      </div>
    </ToolPage>
  );
};

