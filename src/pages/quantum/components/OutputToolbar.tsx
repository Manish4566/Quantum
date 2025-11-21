
import React, { useState } from 'react';
import type { PageId } from '../qv_types';
import { saveProject } from '../services/projectService';

interface OutputToolbarProps {
  imageUrls: string[];
  prompt: string;
  toolId: PageId;
  settings: Record<string, any>;
  onNavigate: (page: PageId) => void;
}

const DownloadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>;
const SaveIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>;
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>;


export const OutputToolbar: React.FC<OutputToolbarProps> = ({ imageUrls, prompt, toolId, settings, onNavigate }) => {
  const [isSaved, setIsSaved] = useState(false);

  const handleDownload = (url: string, index: number) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `qv_${toolId}_${Date.now()}_${index}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleSave = () => {
    saveProject({
        toolId,
        prompt,
        settings,
        outputUrl: imageUrls.length === 1 ? imageUrls[0] : imageUrls,
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleReEdit = () => {
    sessionStorage.setItem('imageToEdit', imageUrls[0]);
    onNavigate('PixelSurgery');
  };

  return (
    <div className="mt-4 p-2 bg-gray-800/50 rounded-lg flex items-center justify-center gap-4">
        {imageUrls.length === 1 && (
             <button onClick={() => handleDownload(imageUrls[0], 0)} className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-300 bg-gray-700 rounded-md hover:bg-gray-600 transition-colors">
                <DownloadIcon /> Download
            </button>
        )}
      <button onClick={handleSave} className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md transition-colors ${isSaved ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>
        <SaveIcon /> {isSaved ? 'Saved!' : 'Save Project'}
      </button>
      {imageUrls.length === 1 && toolId !== 'PixelSurgery' && (
        <button onClick={handleReEdit} className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-300 bg-gray-700 rounded-md hover:bg-gray-600 transition-colors">
            <EditIcon /> Re-Edit
        </button>
      )}
    </div>
  );
};
