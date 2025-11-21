import React from 'react';
import { ActiveView } from '../utils/types';
import { CanvasIcon, EditIcon, ExploreIcon, GuidedLearningIcon, ImageIcon, LiveIcon, LogoIcon, PersonIcon, PlusIcon, RealityPortalIcon, AICalmRoomIcon, SearchIcon, VisiGenAIIcon } from '../components/Icons';

interface ExploreViewProps {
  handleExplorePromptClick: (promptText: string, setActiveView: React.Dispatch<React.SetStateAction<ActiveView>>) => void;
  setActiveView: React.Dispatch<React.SetStateAction<ActiveView>>;
}

export const ExploreView: React.FC<ExploreViewProps> = ({ handleExplorePromptClick, setActiveView }) => {
  return (
    <div className="explore-view">
        <h2>What can I help you with today?</h2>
        <div className="explore-grid">
            <div className="explore-card" onClick={() => handleExplorePromptClick('Write a short story about a brave knight and a friendly dragon.', setActiveView)}>
                <div className="card-icon"><EditIcon /></div>
                <h3>Write a story</h3>
                <p>about a brave knight and a friendly dragon.</p>
            </div>
            <div className="explore-card" onClick={() => handleExplorePromptClick('Explain quantum computing in simple terms.', setActiveView)}>
                <div className="card-icon"><SearchIcon /></div>
                <h3>Explain a concept</h3>
                <p>like quantum computing in simple terms.</p>
            </div>
            <div className="explore-card" onClick={() => handleExplorePromptClick('Help me debug this Python script that is supposed to scrape a website but is failing.', setActiveView)}>
                <div className="card-icon"><LogoIcon /></div>
                <h3>Help me debug</h3>
                <p>a Python script for web scraping.</p>
            </div>
            <div className="explore-card" onClick={() => handleExplorePromptClick('Plan a 5-day trip to the Japanese alps, focusing on hiking and nature.', setActiveView)}>
                <div className="card-icon"><PlusIcon /></div>
                <h3>Plan a trip</h3>
                <p>to the Japanese alps, focus on hiking and nature.</p>
            </div>
             <div className="explore-card" onClick={() => setActiveView('visigen-ai')}>
                <div className="card-icon"><VisiGenAIIcon /></div>
                <h3>VisiGen AI</h3>
                <p>Generate and edit images with powerful AI tools.</p>
            </div>
            <div className="explore-card" onClick={() => setActiveView('pixshop')}>
                <div className="card-icon"><CanvasIcon /></div>
                <h3>PixShop AI Editor</h3>
                <p>Edit your photos with powerful AI commands.</p>
            </div>
            <div className="explore-card" onClick={() => setActiveView('ai-headshot')}>
                <div className="card-icon"><PersonIcon /></div>
                <h3>AI Headshot</h3>
                <p>Generate a professional headshot from a photo.</p>
            </div>
             <div className="explore-card" onClick={() => setActiveView('logo-design')}>
                <div className="card-icon"><LogoIcon /></div>
                <h3>Logo Design</h3>
                <p>Create a stunning animated logo for your brand.</p>
            </div>
            {/* The book-writer tool intro is handled in App.tsx handleStartNewToolChat now */}
            <div className="explore-card" onClick={() => console.log('Book Writer not implemented yet in new structure')}>
                <div className="card-icon"><GuidedLearningIcon /></div>
                <h3>AI Book Writer</h3>
                <p>Co-create a book from idea to final draft with an AI partner.</p>
            </div>
            <div className="explore-card" onClick={() => setActiveView('reality-portal')}>
                <div className="card-icon"><RealityPortalIcon /></div>
                <h3>Reality Portal</h3>
                <p>Step inside your photos and explore them like living 3D worlds.</p>
            </div>
            <div className="explore-card" onClick={() => setActiveView('ai-calm-room')}>
                <div className="card-icon"><AICalmRoomIcon /></div>
                <h3>AI Calm Room</h3>
                <p>Relax, breathe, and heal your mind with AI-powered visuals & sounds.</p>
            </div>
        </div>
    </div>
  );
};