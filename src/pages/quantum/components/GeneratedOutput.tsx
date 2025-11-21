

import React from 'react';
import { Loader } from './Loader';

interface GeneratedOutputProps {
  isLoading: boolean;
  error: string | null;
  images?: string[];
  video?: string;
  loadingMessage?: string;
}

export const GeneratedOutput: React.FC<GeneratedOutputProps> = ({ isLoading, error, images, video, loadingMessage }) => {
  return (
    <div className="w-full bg-gray-900/50 border border-cyan-500/20 rounded-lg p-4 mt-6 min-h-[300px] flex items-center justify-center">
      {isLoading && <Loader message={loadingMessage} />}
      {!isLoading && error && <div className="text-red-400 text-center">{error}</div>}
      {!isLoading && !error && !images && !video && (
        <div className="text-gray-500 text-center">
          <p className="font-orbitron text-lg">Output will appear here</p>
          <p>Configure your settings and press 'Generate'.</p>
        </div>
      )}
      {!isLoading && !error && images && images.length > 0 && (
        <div className={`grid gap-4 ${images.length > 1 ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5' : 'grid-cols-1'}`}>
          {images.map((img, index) => (
            <img key={index} src={img} alt={`Generated image ${index + 1}`} className="rounded-md object-cover w-full h-full shadow-lg shadow-cyan-500/10" />
          ))}
        </div>
      )}
      {!isLoading && !error && video && (
        <video src={video} controls autoPlay loop className="max-w-full max-h-[600px] rounded-md shadow-lg shadow-cyan-500/10" />
      )}
    </div>
  );
};

