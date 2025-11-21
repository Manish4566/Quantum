
import React, { useState } from 'react';
import { ToolPage } from '../components/ToolPage';
import { AnalysisOutput } from '../components/AnalysisOutput';
import { ImageUploader } from '../components/ImageUploader';
import { solveRealWorldMath } from '../services/geminiService';
import type { Tool } from '../qv_types';

interface RealWorldMathProps {
  tool: Tool;
}

export const RealWorldMath: React.FC<RealWorldMathProps> = ({ tool }) => {
  const [image, setImage] = useState<File | null>(null);
  const [question, setQuestion] = useState<string>("How many apples are on the table?");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<any>(null);

  const handleGenerate = async () => {
    if (!image || !question) {
      setError('Please upload an image and ask a question.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysis(null);
    try {
      const result = await solveRealWorldMath(image, question);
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
          <ImageUploader onFileChange={setImage} label="Upload Image for Calculation" id="math-upload" />
          <h3 className="text-xl font-semibold text-cyan-300">Your Question</h3>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g., What is the approximate height of the tree?"
            className="w-full p-3 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-shadow"
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading || !image || !question}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
          >
            {isLoading ? 'Calculating...' : 'Solve'}
          </button>
        </div>
        <div>
          <AnalysisOutput isLoading={isLoading} error={error} data={analysis} title="Calculation Result" />
        </div>
      </div>
    </ToolPage>
  );
};

