
import React, { useState, useEffect } from 'react';
import { ToolPage } from '../components/ToolPage';
import { GeneratedOutput } from '../components/GeneratedOutput';
import { ApiKeyModal } from '../components/ApiKeyModal';
import { OutputToolbar } from '../components/OutputToolbar';
import { generateLivingPhoto } from '../services/geminiService';
import type { Tool, PageId } from '../qv_types';

interface TimeFlowRendererProps {
  tool: Tool;
  setCurrentPage: (page: PageId) => void;
}

export const TimeFlowRenderer: React.FC<TimeFlowRendererProps> = ({ tool, setCurrentPage }) => {
  const [prompt, setPrompt] = useState<string>('A tranquil Japanese garden with a koi pond, cherry blossoms gently falling.');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [video, setVideo] = useState<string | undefined>(undefined);
  const [loadingMessage, setLoadingMessage] = useState<string>("Processing...");
  const [showApiKeyModal, setShowApiKeyModal] = useState<boolean>(false);

  useEffect(() => {
    const checkKey = async () => {
        if(typeof window.aistudio === 'undefined') {
            // Fix: Updated mock aistudio object to match the AIStudio interface.
            // `getHostUrl` is now async, and `getModelQuota` returns a mock ModelQuota object.
            window.aistudio = {
                hasSelectedApiKey: async () => true,
                openSelectKey: async () => console.log("openSelectKey called"),
                getHostUrl: async () => "mock-host",
                getModelQuota: async () => ({
                    metricName: 'mock-metric',
                    maxQuota: 1000,
                    remainingQuota: 1000,
                }),
            };
        }
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
            setShowApiKeyModal(true);
        }
    };
    checkKey();
  }, []);

  const handleGenerate = async () => {
    if (!prompt) {
      setError('Please enter a scene prompt.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setVideo(undefined);
    try {
      const onProgress = (message: string) => setLoadingMessage(message);
      const result = await generateLivingPhoto(prompt, onProgress);
      setVideo(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };
  
  if (showApiKeyModal) {
    return <ApiKeyModal onAcknowledge={() => setShowApiKeyModal(false)} />;
  }

  return (
    <ToolPage tool={tool}>
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-cyan-300">Enter a Scene to Bring to Life</h3>
        <div className="flex gap-4">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A futuristic city skyline at dusk, with flying vehicles..."
            className="flex-grow p-3 bg-gray-800 border border-gray-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-shadow"
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-orbitron"
          >
            {isLoading ? 'Rendering...' : 'Generate Living Photo'}
          </button>
        </div>
        <GeneratedOutput isLoading={isLoading} error={error} video={video} loadingMessage={loadingMessage} />
        {!isLoading && !error && video && (
            <OutputToolbar
              imageUrls={[video]} // Pass video URL as an image URL for saving purposes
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

