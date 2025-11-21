

import React from 'react';
import { Loader } from './Loader';
import { CodeBlock } from './CodeBlock';

interface AnalysisOutputProps {
  isLoading: boolean;
  error: string | null;
  data: any;
  loadingMessage?: string;
  images?: string[];
  title?: string;
}

const renderValue = (value: any, key: string): React.ReactNode => {
    if (typeof value === 'string' && (key.toLowerCase().includes('code') || key.toLowerCase().includes('html'))) {
        return <CodeBlock code={value} language={key.toLowerCase().includes('html') ? 'html' : 'jsx'} />;
    }
    if (typeof value === 'object' && value !== null) {
        return <pre className="text-sm bg-gray-900 p-2 rounded-md whitespace-pre-wrap break-words">{JSON.stringify(value, null, 2)}</pre>;
    }
    return <span className="text-gray-300">{String(value)}</span>;
};


export const AnalysisOutput: React.FC<AnalysisOutputProps> = ({ isLoading, error, data, loadingMessage, images, title = "Analysis Report" }) => {
  const hasData = data && Object.keys(data).length > 0;
  const hasImages = images && images.length > 0;

  return (
    <div className="w-full bg-gray-900/50 border border-cyan-500/20 rounded-lg p-4 mt-6 min-h-[300px] flex flex-col justify-center">
      {isLoading && <Loader message={loadingMessage} />}
      {!isLoading && error && <div className="text-red-400 text-center">{error}</div>}
      
      {!isLoading && !error && !hasData && !hasImages && (
        <div className="text-gray-500 text-center">
          <p className="font-orbitron text-lg">Output will appear here</p>
          <p>Upload your image and press 'Analyze'.</p>
        </div>
      )}

      {!isLoading && !error && (hasData || hasImages) && (
        <div className="space-y-4 animate-fadeIn">
            <h3 className="text-xl font-orbitron text-cyan-400 text-center">{title}</h3>
            
            {hasImages && (
                <div className={`grid gap-4 ${images.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                    {images.map((img, index) => (
                        <img key={index} src={img} alt={`Generated output ${index + 1}`} className="rounded-md object-cover w-full h-full shadow-lg shadow-cyan-500/10" />
                    ))}
                </div>
            )}

            {hasData && (
                <div className="space-y-3 font-mono text-sm">
                    {Object.entries(data).map(([key, value]) => (
                        <div key={key} className="bg-gray-800/60 p-3 rounded-md">
                            <p className="text-cyan-300 font-semibold capitalize">{key.replace(/_/g, ' ')}:</p>
                            {renderValue(value, key)}
                        </div>
                    ))}
                </div>
            )}
        </div>
      )}
    </div>
  );
};

