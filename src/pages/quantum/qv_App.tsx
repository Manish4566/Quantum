
import React, { useState, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { Home } from './pages/Home';
import { NeuralImagination } from './pages/NeuralImagination';
import { RealityFabricator } from './pages/RealityFabricator';
import { QuantumShift } from './pages/QuantumShift';
import { EmotionToWorld } from './pages/EmotionToWorld';
import { MultiRealityHybridizer } from './pages/MultiRealityHybridizer';
import { TimeFlowRenderer } from './pages/TimeFlowRenderer';
import { SceneTeleporter } from './pages/SceneTeleporter';
import { DreamMachine } from './pages/DreamMachine';
import { SymbolicEngine } from './pages/SymbolicEngine';
import { PersonalityArt } from './pages/PersonalityArt';
import { SavedProjects } from './pages/SavedProjects';
import { TOOLS } from './qv_constants';
import type { PageId } from './qv_types';

// Existing Pages
import { ThoughtToImage } from './pages/ThoughtToImage';
import { MultiStyleFusion } from './pages/MultiStyleFusion';
import { PixelSurgery } from './pages/PixelSurgery';
import { RealitySwitch } from './pages/RealitySwitch';
import { StoryToScene } from './pages/StoryToScene';
import { MemoryAwareCharacterEngine } from './pages/MemoryAwareCharacterEngine';
import { ConsciousCompositionEngine } from './pages/ConsciousCompositionEngine';

// New Vision Intelligence Pages
import { ObjectMemory } from './pages/ObjectMemory';
import { DamageDetector } from './pages/DamageDetector';
import { VisionToBlueprint } from './pages/VisionToBlueprint';
import { SceneRebuild } from './pages/SceneRebuild';
import { RealWorldMath } from './pages/RealWorldMath';
import { EmotionScanner } from './pages/EmotionScanner';
import { ProductMaker } from './pages/ProductMaker';
import { VisionCodeGenerator } from './pages/VisionCodeGenerator';
import { HyperStyleTransfer } from './pages/HyperStyleTransfer';
import { SceneSplitMerge } from './pages/SceneSplitMerge';
import { RiskVision } from './pages/RiskVision';
import { FraudDetection } from './pages/FraudDetection';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<PageId>('Home');

  const renderPage = useCallback(() => {
    switch (currentPage) {
      case 'Home':
        return <Home setCurrentPage={setCurrentPage} />;
      // Existing Pages
      case 'NeuralImagination':
        return <NeuralImagination tool={TOOLS.NeuralImagination} setCurrentPage={setCurrentPage} />;
      case 'RealityFabricator':
        return <RealityFabricator tool={TOOLS.RealityFabricator} setCurrentPage={setCurrentPage} />;
      case 'QuantumShift':
        return <QuantumShift tool={TOOLS.QuantumShift} setCurrentPage={setCurrentPage} />;
      case 'EmotionToWorld':
        return <EmotionToWorld tool={TOOLS.EmotionToWorld} setCurrentPage={setCurrentPage} />;
      case 'MultiRealityHybridizer':
        return <MultiRealityHybridizer tool={TOOLS.MultiRealityHybridizer} setCurrentPage={setCurrentPage} />;
      case 'TimeFlowRenderer':
        return <TimeFlowRenderer tool={TOOLS.TimeFlowRenderer} setCurrentPage={setCurrentPage} />;
      case 'SceneTeleporter':
        return <SceneTeleporter tool={TOOLS.SceneTeleporter} setCurrentPage={setCurrentPage} />;
      case 'DreamMachine':
        return <DreamMachine tool={TOOLS.DreamMachine} setCurrentPage={setCurrentPage} />;
      case 'SoulMirrorSymbolicEngine':
        return <SymbolicEngine tool={TOOLS.SoulMirrorSymbolicEngine} setCurrentPage={setCurrentPage} />;
      case 'PersonalityDrivenArtEngine':
        return <PersonalityArt tool={TOOLS.PersonalityDrivenArtEngine} setCurrentPage={setCurrentPage} />;
      case 'ThoughtToImage':
        return <ThoughtToImage tool={TOOLS.ThoughtToImage} setCurrentPage={setCurrentPage} />;
      case 'MultiStyleFusion':
        return <MultiStyleFusion tool={TOOLS.MultiStyleFusion} setCurrentPage={setCurrentPage} />;
      case 'PixelSurgery':
        return <PixelSurgery tool={TOOLS.PixelSurgery} setCurrentPage={setCurrentPage} />;
      case 'RealitySwitch':
        return <RealitySwitch tool={TOOLS.RealitySwitch} setCurrentPage={setCurrentPage} />;
      case 'StoryToScene':
        return <StoryToScene tool={TOOLS.StoryToScene} setCurrentPage={setCurrentPage} />;
      case 'MemoryAwareCharacterEngine':
        return <MemoryAwareCharacterEngine tool={TOOLS.MemoryAwareCharacterEngine} setCurrentPage={setCurrentPage} />;
      case 'ConsciousCompositionEngine':
        return <ConsciousCompositionEngine tool={TOOLS.ConsciousCompositionEngine} setCurrentPage={setCurrentPage} />;
      
      // New Vision Intelligence Pages
      case 'ObjectMemory':
        return <ObjectMemory tool={TOOLS.ObjectMemory} />;
      case 'DamageDetector':
        return <DamageDetector tool={TOOLS.DamageDetector} />;
      case 'VisionToBlueprint':
        return <VisionToBlueprint tool={TOOLS.VisionToBlueprint} />;
      case 'SceneRebuild':
        return <SceneRebuild tool={TOOLS.SceneRebuild} setCurrentPage={setCurrentPage} />;
      case 'RealWorldMath':
        return <RealWorldMath tool={TOOLS.RealWorldMath} />;
      case 'EmotionScanner':
        return <EmotionScanner tool={TOOLS.EmotionScanner} />;
      case 'ProductMaker':
        return <ProductMaker tool={TOOLS.ProductMaker} />;
      case 'VisionCodeGenerator':
        return <VisionCodeGenerator tool={TOOLS.VisionCodeGenerator} />;
      case 'HyperStyleTransfer':
        return <HyperStyleTransfer tool={TOOLS.HyperStyleTransfer} setCurrentPage={setCurrentPage} />;
      case 'SceneSplitMerge':
        return <SceneSplitMerge tool={TOOLS.SceneSplitMerge} setCurrentPage={setCurrentPage} />;
      case 'RiskVision':
        return <RiskVision tool={TOOLS.RiskVision} />;
      case 'FraudDetection':
        return <FraudDetection tool={TOOLS.FraudDetection} />;

      case 'SavedProjects':
        return <SavedProjects setCurrentPage={setCurrentPage} />;
      default:
        return <Home setCurrentPage={setCurrentPage} />;
    }
  }, [currentPage]);

  return (
    <div className="flex h-screen bg-gray-900 text-gray-200 overflow-hidden qv-app-container">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <main className="flex-1 overflow-y-auto bg-gray-900/50 backdrop-blur-sm">
        <div className="p-4 sm:p-6 lg:p-8 h-full">
          {renderPage()}
        </div>
      </main>
    </div>
  );
};

export default App;

