
import { Chat } from "@google/genai";
import { ModelType, ActiveView } from "./types";

export const modelDisplayNames: { [key in ModelType]: string } = {
    'gemini-2.5-flash': '2.5 Flash',
    'gemini-2.5-pro': '2.5 Pro',
};

export const viewTitles: { [key in ActiveView]: string } = {
    chat: 'Gemini',
    pixshop: 'PixShop AI Editor',
    'ai-headshot': 'AI Headshot Photographer',
    'logo-design': 'AI Animated Logo Designer',
    'visigen-ai': 'VisiGen AI',
    explore: 'Explore',
    'live-chat': 'Live Conversation',
    'reality-portal': 'Reality Portal',
    'ai-calm-room': 'AI Calm Room',
    'quantum': 'QuantumVision AI', // New entry
};

export const getConfigForModel = (model: ModelType) => {
    const baseConfig = { systemInstruction: "You are a helpful and creative assistant." };
    if (model === 'gemini-2.5-pro') {
      return {
        ...baseConfig,
        thinkingConfig: { thinkingBudget: 32768 }
      };
    }
    return baseConfig;
};
