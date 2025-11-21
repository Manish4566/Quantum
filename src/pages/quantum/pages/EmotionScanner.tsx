
import React, { useState } from 'react';
import { ToolPage } from '../components/ToolPage';
import { AnalysisOutput } from '../components/AnalysisOutput';
import { ImageUploader } from '../components/ImageUploader';
import { scanEmotions } from '../services/geminiService';
import type { Tool } from '../qv_types';

interface EmotionScannerProps {
  tool: Tool;
}

export const EmotionScanner: React.FC<EmotionScannerProps> = ({ tool }) => {
  const [image, setImage] = useState<File | null>(null);
  const [hasConsent, setHasConsent] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<any>(null);

  const handleGenerate = async () => {
    if (!image) {
      setError('Please upload an image.');
      return;
    }
    if (!hasConsent) {
      setError('You must get consent from all individuals in the photo before analyzing.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysis(null);
    try {
      const result = await scanEmotions(image);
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
            <strong>Warning:</strong> AI-based emotion detection can be inaccurate and biased. Use this tool responsibly and with full consent from all individuals pictured. This is not a diagnostic tool.
          </div>
          <ImageUploader onFileChange={setImage} label="Upload Photo with People" id="emotion-upload" />
          <div className="flex items-center space-x-2">
             <input 
                type="checkbox" 
                id="consent" 
                checked={hasConsent} 
                onChange={(e) => setHasConsent(e.target.checked)}
                className="h-4 w-4 rounded bg-gray-700 border-gray-600 text-cyan-500 focus:ring-cyan-600"
             />
             <label htmlFor="consent" className="text-gray-400 text-sm">I have obtained consent from everyone in this photo.</label>
          </div>
          <button
            onClick={handleGenerate}
            disabled={isLoading || !image || !hasConsent}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
          >
            {isLoading ? 'Scanning...' : 'Scan Emotions'}
          </button>
        </div>
        <div>
          <AnalysisOutput isLoading={isLoading} error={error} data={analysis} title="Emotion Analysis" />
        </div>
      </div>
    </ToolPage>
  );
};

