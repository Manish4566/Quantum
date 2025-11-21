import React, { useCallback } from "react";
import ai from "../utils/api";
import { Modality } from "@google/genai";
import { decode, decodeAudioData, createBlob } from "../utils/audio";
import { LiveIcon, StopLiveIcon } from "../components/Icons";

interface LiveChatViewProps {
  isLiveActive: boolean;
  liveStatus: 'idle' | 'connecting' | 'connected' | 'error' | 'ended';
  transcripts: { speaker: 'user' | 'model', text: string }[];
  handleToggleLiveSession: () => Promise<void>; // This is the main toggle function
  // These refs and states are passed down from App.tsx or useChatSession
  liveSessionPromiseRef: React.MutableRefObject<Promise<any> | null>;
  inputAudioContextRef: React.MutableRefObject<AudioContext | null>;
  outputAudioContextRef: React.MutableRefObject<AudioContext | null>;
  microphoneStreamRef: React.MutableRefObject<MediaStream | null>;
  scriptProcessorRef: React.MutableRefObject<ScriptProcessorNode | null>;
  audioSourcesRef: React.MutableRefObject<Set<AudioBufferSourceNode>>;
  nextStartTimeRef: React.MutableRefObject<number>;
  currentInputTranscriptionRef: React.MutableRefObject<string>;
  currentOutputTranscriptionRef: React.MutableRefObject<string>;
  setIsLiveActive: React.Dispatch<React.SetStateAction<boolean>>;
  setLiveStatus: React.Dispatch<React.SetStateAction<'idle' | 'connecting' | 'connected' | 'error' | 'ended'>>;
  setTranscripts: React.Dispatch<React.SetStateAction<{ speaker: 'user' | 'model', text: string }[]>>;
}

export const LiveChatView: React.FC<LiveChatViewProps> = ({
  isLiveActive,
  liveStatus,
  transcripts,
  handleToggleLiveSession,
  liveSessionPromiseRef,
  inputAudioContextRef,
  outputAudioContextRef,
  microphoneStreamRef,
  scriptProcessorRef,
  audioSourcesRef,
  nextStartTimeRef,
  currentInputTranscriptionRef,
  currentOutputTranscriptionRef,
  setIsLiveActive,
  setLiveStatus,
  setTranscripts,
}) => {
    // This local `handleToggleLiveSession` encapsulates the details of stopping/starting the session
    // It's separated from the App.tsx's `handleToggleLiveSession` which is more about a global state
    const toggleLiveSessionLocal = useCallback(async () => {
        if (isLiveActive) {
            // Logic to stop session
            if (liveSessionPromiseRef.current) {
                liveSessionPromiseRef.current.then(session => session.close());
            }
            if (microphoneStreamRef.current) {
                microphoneStreamRef.current.getTracks().forEach(track => track.stop());
                microphoneStreamRef.current = null;
            }
            if (scriptProcessorRef.current) {
                scriptProcessorRef.current.disconnect();
                scriptProcessorRef.current = null;
            }
            if (inputAudioContextRef.current && inputAudioContextRef.current.state !== 'closed') {
                inputAudioContextRef.current.close();
            }
            if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
                outputAudioContextRef.current.close();
            }
            setIsLiveActive(false);
            setLiveStatus('ended');
            liveSessionPromiseRef.current = null;
        } else {
            // Logic to start session
            setLiveStatus('connecting');
            setTranscripts([]);
            currentInputTranscriptionRef.current = '';
            currentOutputTranscriptionRef.current = '';

            try {
                inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
                outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
                nextStartTimeRef.current = 0;
                audioSourcesRef.current.clear();
                
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                microphoneStreamRef.current = stream;

                liveSessionPromiseRef.current = ai.live.connect({
                    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                    callbacks: {
                        onopen: () => {
                            setIsLiveActive(true);
                            setLiveStatus('connected');
                            const source = inputAudioContextRef.current!.createMediaStreamSource(stream);
                            const scriptProcessor = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
                            scriptProcessorRef.current = scriptProcessor;
                            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                                const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                                const pcmBlob = createBlob(inputData);
                                liveSessionPromiseRef.current?.then((session) => {
                                session.sendRealtimeInput({ media: pcmBlob });
                                });
                            };
                            source.connect(scriptProcessor);
                            scriptProcessor.connect(inputAudioContextRef.current!.destination);
                        },
                        onmessage: async (message) => {
                            if (message.serverContent?.outputTranscription) {
                                currentOutputTranscriptionRef.current += message.serverContent.outputTranscription.text;
                            }
                            if (message.serverContent?.inputTranscription) {
                                currentInputTranscriptionRef.current += message.serverContent.inputTranscription.text;
                            }
                            if (message.serverContent?.turnComplete) {
                                const fullInput = currentInputTranscriptionRef.current;
                                const fullOutput = currentOutputTranscriptionRef.current;
                                setTranscripts(prev => {
                                    const newTranscripts = [...prev];
                                    if (fullInput.trim()) newTranscripts.push({ speaker: 'user', text: fullInput });
                                    if (fullOutput.trim()) newTranscripts.push({ speaker: 'model', text: fullOutput });
                                    return newTranscripts;
                                });
                                currentInputTranscriptionRef.current = '';
                                currentOutputTranscriptionRef.current = '';
                            }
                            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData.data;
                            if (base64Audio) {
                                const outputCtx = outputAudioContextRef.current!;
                                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
                                const audioBuffer = await decodeAudioData(decode(base64Audio), outputCtx, 24000, 1);
                                const source = outputCtx.createBufferSource();
                                source.buffer = audioBuffer;
                                source.connect(outputCtx.destination);
                                source.addEventListener('ended', () => { audioSourcesRef.current.delete(source); });
                                source.start(nextStartTimeRef.current);
                                nextStartTimeRef.current += audioBuffer.duration;
                                audioSourcesRef.current.add(source);
                            }
                            if (message.serverContent?.interrupted) {
                                for (const source of audioSourcesRef.current.values()) {
                                source.stop();
                                }
                                audioSourcesRef.current.clear();
                                nextStartTimeRef.current = 0;
                            }
                        },
                        onerror: (e) => {
                            console.error('Live session error:', e);
                            setLiveStatus('error');
                            if (isLiveActive) toggleLiveSessionLocal(); // Use local toggle to stop
                        },
                        onclose: () => {
                            if (isLiveActive) toggleLiveSessionLocal(); // Use local toggle to stop
                        },
                    },
                    config: {
                        responseModalities: [Modality.AUDIO],
                        inputAudioTranscription: {},
                        outputAudioTranscription: {},
                    },
                });
            } catch (error) {
                console.error("Failed to start live session:", error);
                setLiveStatus('error');
                setIsLiveActive(false);
            }
        }
    }, [isLiveActive, liveSessionPromiseRef, microphoneStreamRef, scriptProcessorRef, inputAudioContextRef, outputAudioContextRef, audioSourcesRef, nextStartTimeRef, currentInputTranscriptionRef, currentOutputTranscriptionRef, setIsLiveActive, setLiveStatus, setTranscripts]);


  return (
    <div className="live-chat-view">
        <div className="live-status-indicator">
            <span className={`status-dot ${liveStatus}`}></span>
            <span className="status-text">{liveStatus.charAt(0).toUpperCase() + liveStatus.slice(1)}</span>
        </div>
        <div className="live-transcript-container">
            {transcripts.length === 0 && (liveStatus === 'idle' || liveStatus === 'ended') && (
                <div className="live-intro">
                    <LiveIcon />
                    <h2>Start a conversation</h2>
                    <p>Click the button below to talk with Gemini in real-time.</p>
                </div>
            )}
             {transcripts.map((t, i) => (
                <div key={i} className={`transcript-entry ${t.speaker}`}>
                    <span className="speaker-label">{t.speaker === 'user' ? 'You' : 'Gemini'}:</span>
                    <p>{t.text}</p>
                </div>
            ))}
            {liveStatus === 'error' && (
                 <div className="live-error">
                    <p>Something went wrong. Please check your microphone permissions and try again.</p>
                </div>
            )}
        </div>
        <div className="live-controls">
            <button 
                className={`live-session-btn ${isLiveActive ? 'active' : ''}`}
                onClick={toggleLiveSessionLocal} // Use the local toggle
                disabled={liveStatus === 'connecting'}
            >
                {isLiveActive ? <StopLiveIcon /> : <LiveIcon />}
                <span>{isLiveActive ? 'End Session' : liveStatus === 'connecting' ? 'Connecting...' : 'Start Session'}</span>
            </button>
        </div>
    </div>
  );
};