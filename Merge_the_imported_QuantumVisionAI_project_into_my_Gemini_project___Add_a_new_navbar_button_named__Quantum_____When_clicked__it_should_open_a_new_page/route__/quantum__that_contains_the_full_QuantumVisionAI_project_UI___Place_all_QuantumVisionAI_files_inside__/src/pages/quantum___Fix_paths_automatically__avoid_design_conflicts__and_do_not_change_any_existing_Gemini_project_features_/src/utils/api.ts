import { GoogleGenAI } from "@google/genai";

// Initialize GoogleGenAI instance once
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export default ai;