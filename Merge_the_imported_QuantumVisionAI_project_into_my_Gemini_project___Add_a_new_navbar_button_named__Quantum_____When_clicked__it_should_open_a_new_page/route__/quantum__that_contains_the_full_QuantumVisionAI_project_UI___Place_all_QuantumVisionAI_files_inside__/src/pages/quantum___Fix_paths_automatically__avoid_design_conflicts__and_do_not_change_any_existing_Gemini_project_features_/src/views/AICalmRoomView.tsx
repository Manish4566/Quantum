import React, { useState, useRef, useEffect, useCallback } from "react";
import ai from "../utils/api";
import { Modality, Type } from "@google/genai";
import { decode, decodeAudioData } from "../utils/audio";
import { ListenIcon, PlusIcon, StopIcon } from "../components/Icons";

declare global {
    interface Window {
      aistudio: {
        openSelectKey: () => Promise<void>;
        hasSelectedApiKey: () => Promise<boolean>;
      };
    }
}

export const AICalmRoomView: React.FC = () => {
    type Step = 'mood' | 'generating' | 'room';
    const [step, setStep] = useState<Step>('mood');
    const [mood, setMood] = useState('');
    const [generatedVideoUri, setGeneratedVideoUri] = useState<string | null>(null);
    const [affirmations, setAffirmations] = useState<string[]>([]);
    const [currentAffirmationIndex, setCurrentAffirmationIndex] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [progressMessage, setProgressMessage] = useState('');
    const [hasSelectedApiKey, setHasSelectedApiKey] = useState(true);
    const [isSpeaking, setIsSpeaking] = useState(false);

    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
    const nextStartTimeRef = useRef<number>(0);

    const moods = ['Calm', 'Focus', 'Joy', 'Creative', 'Tired', 'Anxious'];
    const moodPrompts = {
        'Calm': { video: 'A serene, endless loop of gentle ocean waves softly lapping on a sandy beach under a calm, cloudy sky. Peaceful and relaxing.', affirmations: 'calm, reassurance, and safety' },
        'Focus': { video: 'A mesmerizing, slow-motion loop of geometric lines and patterns shifting and evolving with a dark background. Minimalist and hypnotic.', affirmations: 'focus, clarity, and productivity' },
        'Joy': { video: 'An endless loop of a sun-drenched meadow with gently swaying wildflowers and soft light particles floating in the air. Warm, happy, and uplifting.', affirmations: 'joy, gratitude, and positivity' },
        'Creative': { video: 'An abstract, slowly swirling nebula of vibrant, dream-like colors. A cosmic dance of paint and light, inspiring imagination.', affirmations: 'creativity, inspiration, and new ideas' },
        'Tired': { video: 'An endless loop of a cozy, dimly lit room with a crackling fireplace and gentle rain tapping on the window. Warm and comforting.', affirmations: 'rest, relaxation, and rejuvenation' },
        'Anxious': { video: 'A peaceful, endless loop of looking up through a canopy of lush green forest leaves, with gentle sunlight filtering through. Grounding and stable.', affirmations: 'peace, security, and releasing worry' },
    };

    const checkApiKey = useCallback(async () => {
        if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
            const hasKey = await window.aistudio.hasSelectedApiKey();
            setHasSelectedApiKey(hasKey);
            return hasKey;
        }
        setHasSelectedApiKey(true);
        return true;
    }, []);
    useEffect(() => { checkApiKey(); }, [checkApiKey]);

    const handleSelectApiKey = async () => {
      await window.aistudio.openSelectKey();
      await checkApiKey();
    };

    const handleMoodSelect = async (selectedMood: string) => {
        const hasKey = await checkApiKey();
        if (!hasKey) {
            setError("Please select a Project API Key to create your Calm Room.");
            return;
        }
        setMood(selectedMood);
        setStep('generating');
        setError(null);

        try {
            const videoPromise = (async () => {
                setProgressMessage("Creating a calming visual...");
                const prompt = moodPrompts[selectedMood as keyof typeof moodPrompts].video;
                let op = await ai.models.generateVideos({ model: 'veo-3.1-fast-generate-preview', prompt, config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '16:9' } });
                while (!op.done) {
                    await new Promise(r => setTimeout(r, 5000));
                    op = await ai.operations.getVideosOperation({ operation: op });
                }
                if (op.error) throw new Error(op.error.message);
                const link = op.response?.generatedVideos?.[0]?.video?.uri;
                if (!link) throw new Error("Video generation failed to return a link.");
                const res = await fetch(`${link}&key=${process.env.GEMINI_API_KEY}`);
                return URL.createObjectURL(await res.blob());
            })();
            
            const affirmationPromise = (async () => {
                setProgressMessage("Writing positive affirmations...");
                const prompt = `Generate a JSON array of 5 short, comforting affirmations related to the feeling of ${moodPrompts[selectedMood as keyof typeof moodPrompts].affirmations}. The response must be only the JSON array.`;
                const res = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: prompt,
                    config: { responseMimeType: 'application/json', responseSchema: { type: Type.ARRAY, items: { type: Type.STRING } } }
                });
                return JSON.parse(res.text);
            })();

            const [videoResult, affirmationResult] = await Promise.all([videoPromise, affirmationPromise]);
            
            setGeneratedVideoUri(videoResult);
            setAffirmations(affirmationResult);
            setStep('room');

        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
            if (errorMessage.includes("Requested entity was not found")) {
                 setError("Your API Key is invalid. Please select a valid project API key.");
                 setHasSelectedApiKey(false);
            } else {
                 setError(errorMessage);
            }
            setStep('mood');
        }
    };

    useEffect(() => {
        if (step === 'room' && affirmations.length > 0) {
            const interval = setInterval(() => {
                setCurrentAffirmationIndex(prev => (prev + 1) % affirmations.length);
            }, 6000);
            return () => clearInterval(interval);
        }
    }, [step, affirmations]);

    const handlePlayAffirmations = async () => {
        if (isSpeaking) {
            audioSourcesRef.current.forEach(source => source.stop());
            audioSourcesRef.current.clear();
            setIsSpeaking(false);
            return;
        }

        setIsSpeaking(true);
        outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        nextStartTimeRef.current = 0;
        
        try {
            for (const text of affirmations) {
                const response = await ai.models.generateContent({
                    model: "gemini-2.5-flash-preview-tts",
                    contents: [{ parts: [{ text }] }],
                    config: { responseModalities: [Modality.AUDIO] },
                });

                const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
                if (base64Audio) {
                    const outputCtx = outputAudioContextRef.current!;
                    nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
                    const audioBuffer = await decodeAudioData(decode(base64Audio), outputCtx, 24000, 1);
                    const source = outputCtx.createBufferSource();
                    source.buffer = audioBuffer;
                    source.connect(outputCtx.destination);
                    source.start(nextStartTimeRef.current);
                    nextStartTimeRef.current += audioBuffer.duration;
                    audioSourcesRef.current.add(source);
                }
            }
        } catch (err) {
            console.error("TTS error:", err);
            setError("Could not play affirmations.");
        } finally {
            setTimeout(() => setIsSpeaking(false), nextStartTimeRef.current * 1000 - outputAudioContextRef.current.currentTime * 1000);
        }
    };
    
    if (step === 'generating') {
        return (
            <div className="calm-loading-view">
                <div className="loader"><div className="dot"></div><div className="dot"></div><div className="dot"></div></div>
                <h2>{progressMessage}</h2>
            </div>
        );
    }
    
    if (step === 'room') {
        return (
            <div className="calm-room-view">
                <video className="calm-video-bg" src={generatedVideoUri!} autoPlay loop muted />
                <div className="calm-overlay">
                    <div className="affirmation-container">
                        <p key={currentAffirmationIndex}>{affirmations[currentAffirmationIndex]}</p>
                    </div>
                    <div className="calm-controls">
                        <button onClick={handlePlayAffirmations} disabled={isSpeaking}>
                            {isSpeaking ? <StopIcon/> : <ListenIcon/>}
                            <span>{isSpeaking ? 'Speaking...' : 'Listen to Affirmations'}</span>
                        </button>
                         <button onClick={() => setStep('mood')}>
                            <PlusIcon/>
                            <span>Change Mood</span>
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="ai-calm-room-view">
            <header>
                <h1>AI Calm Room</h1>
                <p>Relax your mind with AI-powered visuals and sound.</p>
            </header>
            <h2>How are you feeling right now?</h2>
            <div className="mood-selection-grid">
                {moods.map(m => (
                    <button key={m} className="mood-btn" onClick={() => handleMoodSelect(m)}>{m}</button>
                ))}
            </div>
             {error && <p className="rp-error">{error}</p>}
             {!hasSelectedApiKey && (
                 <div className="api-key-prompt rp-api-key-prompt">
                     <p>A Project API Key is required to generate visuals.</p>
                     <button onClick={handleSelectApiKey}>Select Project API Key</button>
                 </div>
             )}
        </div>
    );
};