
import { Chat } from "@google/genai";

// Define the Blob type for audio, as it is not exported directly by the SDK.
export interface BlobData {
    data: string;
    mimeType: string;
}

// Define the structure for a grounding source
export interface GroundingSource {
    web?: {
      uri: string;
      title: string;
    };
}

// Define the structure for a single message part
export interface MessagePart {
    text?: string;
    inlineData?: {
      mimeType: string;
      data: string;
    };
    videoData?: {
      uri: string;
      mimeType: string;
    };
}

// Define the structure for a chat message
export interface ChatMessage {
    role: 'user' | 'model';
    parts: MessagePart[];
    sources?: GroundingSource[];
    type?: 'tool-intro';
}

export type ModelType = 'gemini-2.5-flash' | 'gemini-2.5-pro';

// Define the structure for a chat session
export interface ChatSession {
    title: string;
    messages: ChatMessage[];
    chatInstance: Chat;
    model: ModelType;
}

export type ActiveView = 'chat' | 'pixshop' | 'ai-headshot' | 'logo-design' | 'explore' | 'live-chat' | 'visigen-ai' | 'reality-portal' | 'ai-calm-room' | 'quantum';
