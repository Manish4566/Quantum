
import type React from 'react';

export type PageId =
  | 'Home'
  | 'NeuralImagination'
  | 'RealityFabricator'
  | 'QuantumShift'
  | 'EmotionToWorld'
  | 'MultiRealityHybridizer'
  | 'TimeFlowRenderer'
  | 'SoulMirrorSymbolicEngine'
  | 'DreamMachine'
  | 'SceneTeleporter'
  | 'PersonalityDrivenArtEngine'
  | 'SavedProjects'
  // Existing Tools
  | 'ThoughtToImage'
  | 'MultiStyleFusion'
  | 'PixelSurgery'
  | 'RealitySwitch'
  | 'StoryToScene'
  | 'MemoryAwareCharacterEngine'
  | 'ConsciousCompositionEngine'
  // New Vision Intelligence Tools
  | 'ObjectMemory'
  | 'DamageDetector'
  | 'VisionToBlueprint'
  | 'SceneRebuild'
  | 'RealWorldMath'
  | 'EmotionScanner'
  | 'ProductMaker'
  | 'VisionCodeGenerator'
  | 'HyperStyleTransfer'
  | 'SceneSplitMerge'
  | 'RiskVision'
  | 'FraudDetection';


export interface Tool {
  id: PageId;
  name: string;
  description: string;
  longDescription: string;
  icon: React.ReactNode;
}

export interface Project {
  id: string;
  toolId: PageId;
  prompt: string;
  settings: Record<string, any>;
  outputUrl: string | string[]; // URL or array of URLs
  timestamp: number;
}

// Fix: Centralized AIStudio related types to prevent declaration conflicts.
export interface AIStudio {
  hasSelectedApiKey: () => Promise<boolean>;
  openSelectKey: () => Promise<void>;
  getHostUrl: () => Promise<string>;
  getModelQuota: () => Promise<ModelQuota>;
}

export interface ModelQuota {
  metricName: string;
  maxQuota: number;
  remainingQuota: number;
}

// Fix: Centralized global Window interface augmentation for aistudio.
declare global {
  interface Window {
    aistudio: AIStudio;
  }
}

