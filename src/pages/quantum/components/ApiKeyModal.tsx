

import React from 'react';

interface ApiKeyModalProps {
  onAcknowledge: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ onAcknowledge }) => {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-gray-800 border border-cyan-500/30 rounded-lg p-8 max-w-lg text-center shadow-2xl shadow-cyan-500/10">
        <h3 className="text-2xl font-orbitron text-cyan-400 mb-4">Veo Engine Requires API Key</h3>
        <p className="text-gray-300 mb-6">
          Video generation with the Time-Flow Renderer (Veo) requires a project-specific API key. When you click 'Generate', a dialog will appear prompting you to select your key.
        </p>
        <p className="text-sm text-gray-500 mb-6">
          Please ensure you have set up billing for your project. For more information, visit{' '}
          <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">
            Google AI Billing Documentation
          </a>.
        </p>
        <button
          onClick={onAcknowledge}
          className="bg-cyan-500 hover:bg-cyan-400 text-gray-900 font-bold py-2 px-6 rounded-lg transition-colors duration-300 transform hover:scale-105"
        >
          I Understand
        </button>
      </div>
    </div>
  );
};

