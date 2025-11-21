import React, { useState, useRef, useEffect, useCallback } from "react";
import ai from "../utils/api";
import { Modality } from "@google/genai";
import { DownloadIcon, ExploreIcon, PlusIcon, PersonIcon, ImageIcon, UploadIcon } from "../components/Icons";

declare global {
    interface Window {
      aistudio: {
        openSelectKey: () => Promise<void>;
        hasSelectedApiKey: () => Promise<boolean>;
      };
    }
}

export const AIHeadshotView: React.FC = () => {
    const [selfie, setSelfie] = useState<{ file: File, preview: string, data: string, mimeType: string } | null>(null);
    const [customChanges, setCustomChanges] = useState("");
    const [backgroundOption, setBackgroundOption] = useState<'default' | 'image' | 'color'>('default');
    const [backgroundImage, setBackgroundImage] = useState<{ file: File, preview: string, data: string, mimeType: string } | null>(null);
    const [backgroundColor, setBackgroundColor] = useState<string>('#ffffff');
    const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [hasSelectedApiKey, setHasSelectedApiKey] = useState(true);
    
    const fileInputRef = useRef<HTMLInputElement>(null);
    const bgFileInputRef = useRef<HTMLInputElement>(null);

    const styles = [
        { name: 'Corporate Grey', prompt: 'a professional corporate headshot with a solid light grey background, sharp lighting, wearing a formal business suit.' },
        { name: 'Modern Tech Office', prompt: 'a professional headshot in a modern, slightly blurred tech office background with natural light, wearing smart casual attire.' },
        { name: 'Outdoor Natural', prompt: 'a friendly, approachable headshot taken outdoors with a soft, natural, blurred green background, wearing casual clothing.' },
        { name: 'Classic Dark', prompt: 'a dramatic, classic headshot with a dark, moody background, studio lighting, looking confident and professional.' },
        { name: 'Creative & Vibrant', prompt: 'a creative and vibrant headshot with a colorful, abstract background, expressing a friendly and energetic personality.' },
    ];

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

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                setSelfie({
                    file: file,
                    preview: URL.createObjectURL(file),
                    data: result.split(',')[1],
                    mimeType: file.type,
                });
                setGeneratedImage(null);
                setError(null);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleBackgroundImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                setBackgroundImage({
                    file: file,
                    preview: URL.createObjectURL(file),
                    data: result.split(',')[1],
                    mimeType: file.type,
                });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleDropzoneClick = () => {
        fileInputRef.current?.click();
    };

    const handleGenerate = async () => {
        if (!selfie || !selectedStyle) {
            setError("Please upload a selfie and select a style.");
            return;
        }

        const hasKey = await checkApiKey();
        if (!hasKey) {
            setError("Please select a Project API Key to generate headshots.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);

        const selectedStyleData = styles.find(s => s.name === selectedStyle);
        if (!selectedStyleData) {
            setError("Invalid style selected.");
            setIsLoading(false);
            return;
        }

        const parts: any[] = [{ inlineData: { data: selfie.data, mimeType: selfie.mimeType } }];
        let finalPrompt = selectedStyleData.prompt;

        if (backgroundOption === 'image' && backgroundImage) {
            parts.push({ inlineData: { data: backgroundImage.data, mimeType: backgroundImage.mimeType } });
            finalPrompt = `Take the person from the first image and place them onto the background from the second image. The final image should be a professional headshot. Apply the style attributes from this description, but use the provided background image instead of the one described: "${selectedStyleData.prompt}".`;
        } else if (backgroundOption === 'color') {
            finalPrompt += ` IMPORTANT: Override any background described in the style and use a solid color background with the hex code ${backgroundColor}.`;
        }

        if (customChanges.trim()) {
            finalPrompt += ` Also apply these custom changes, which take priority over the base style: "${customChanges.trim()}".`;
        }
        
        parts.push({ text: finalPrompt });
        
        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: { parts: parts },
                config: {
                    responseModalities: [Modality.IMAGE],
                },
            });

            const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
            if (imagePart?.inlineData) {
                const base64ImageBytes = imagePart.inlineData.data;
                const mimeType = imagePart.inlineData.mimeType;
                setGeneratedImage(`data:${mimeType};base64,${base64ImageBytes}`);
            } else {
                let detailedError = "The AI did not return an image.";
                const blockReason = response.promptFeedback?.blockReason;
                const finishReason = response.candidates?.[0]?.finishReason;
                const textResponse = response.text?.trim();

                if (blockReason) {
                    detailedError = `Request blocked due to '${blockReason}'.`;
                    if (response.promptFeedback.blockReasonMessage) {
                        detailedError += ` Details: ${response.promptFeedback.blockReasonMessage}`;
                    }
                } else if (finishReason && finishReason !== 'STOP') {
                    detailedError = `Generation failed. Reason: ${finishReason}. Please adjust your prompt or image.`;
                } else if (textResponse) {
                    detailedError = `The AI returned a text message instead of an image: "${textResponse}"`;
                } else {
                    detailedError += " It might be due to a safety policy or a prompt that is too complex. Please try a different image or style.";
                }
                throw new Error(detailedError);
            }
        } catch (err) {
            console.error("AI Headshot Generation Error:", err);
            const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };
    
    if (isLoading) {
        return (
            <div className="ai-headshot-view">
                <div className="headshot-loading-container">
                    <div className="loader"><div className="dot"></div><div className="dot"></div><div className="dot"></div></div>
                    <h2>Generating your professional headshot...</h2>
                    <p>This may take a moment. Please don't close this window.</p>
                </div>
            </div>
        );
    }

    if (generatedImage) {
        return (
            <div className="ai-headshot-view">
                <div className="headshot-results-container">
                    <h2>Your AI Headshot is Ready!</h2>
                    <div className="generated-image-wrapper">
                        <img src={generatedImage} alt="Generated AI Headshot" />
                    </div>
                    <div className="results-actions">
                        <a href={generatedImage} download="ai-headshot.png" className="generate-headshot-btn">
                            <DownloadIcon /> Download
                        </a>
                        <button onClick={() => { 
                            setGeneratedImage(null); 
                            setSelfie(null); 
                            setSelectedStyle(null);
                            setCustomChanges("");
                            setBackgroundOption('default');
                            setBackgroundImage(null);
                            setBackgroundColor('#ffffff');
                         }} className="start-over-btn">
                            <PlusIcon /> Create Another
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="ai-headshot-view">
            <div className="headshot-container">
                <header className="headshot-header">
                    <div className="headshot-logo"><ExploreIcon /></div>
                    <h1>AI Headshot Photographer</h1>
                    <p>Transform your selfie into a professional headshot in three easy steps.</p>
                </header>

                <section className="headshot-step">
                    <div className="step-number">1</div>
                    <h2>Upload a Selfie</h2>
                    <div 
                        className={`upload-dropzone ${selfie ? 'has-image' : ''}`} 
                        onClick={handleDropzoneClick}
                        role="button"
                        aria-label="Upload selfie"
                    >
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" style={{ display: 'none' }} />
                        {selfie ? (
                            <>
                                <img src={selfie.preview} alt="Selfie preview" className="selfie-preview" />
                                <div className="change-image-overlay">
                                    <p>{selfie.file.name}</p>
                                    <span>Click to change image</span>
                                </div>
                            </>
                        ) : (
                            <div className="upload-prompt">
                                <ImageIcon />
                                <p>Drag & drop or click to upload</p>
                                <span>PNG, JPG, or WEBP</span>
                            </div>
                        )}
                    </div>
                    <div className="headshot-options">
                        <label htmlFor="custom-changes">Optional: Describe any custom changes</label>
                        <textarea 
                            id="custom-changes"
                            placeholder="e.g., 'Change my t-shirt to a dark blue suit', 'Make the background a modern library'..."
                            value={customChanges}
                            onChange={(e) => setCustomChanges(e.target.value)}
                        />
                    </div>
                    <div className="headshot-options">
                         <label>Optional: Customize the background</label>
                         <div className="background-toggle">
                             <button className={backgroundOption === 'default' ? 'active' : ''} onClick={() => setBackgroundOption('default')}>Default</button>
                             <button className={backgroundOption === 'image' ? 'active' : ''} onClick={() => setBackgroundOption('image')}>Image</button>
                             <button className={backgroundOption === 'color' ? 'active' : ''} onClick={() => setBackgroundOption('color')}>Color</button>
                         </div>
                         {backgroundOption === 'image' && (
                            <div className="background-uploader" role="button" onClick={() => bgFileInputRef.current?.click()}>
                                <input type="file" ref={bgFileInputRef} onChange={handleBackgroundImageChange} accept="image/*" style={{ display: 'none' }} />
                                {backgroundImage ? (
                                    <img src={backgroundImage.preview} alt="Background preview" className="background-preview" />
                                ) : (
                                    <span>Click to upload background image</span>
                                )}
                            </div>
                        )}
                        {backgroundOption === 'color' && (
                            <div className="background-color-picker">
                                <label htmlFor="bg-color">Select background color:</label>
                                <input 
                                    type="color" 
                                    id="bg-color" 
                                    value={backgroundColor} 
                                    onChange={(e) => setBackgroundColor(e.target.value)} 
                                />
                                <span>{backgroundColor}</span>
                            </div>
                        )}
                    </div>
                </section>

                <section className="headshot-step">
                    <div className="step-number">2</div>
                    <h2>Select a Style</h2>
                    <div className="style-grid">
                        {styles.map(style => (
                            <div 
                                key={style.name} 
                                className={`style-card ${selectedStyle === style.name ? 'selected' : ''}`}
                                onClick={() => setSelectedStyle(style.name)}
                                role="button"
                                aria-pressed={selectedStyle === style.name}
                                tabIndex={0}
                            >
                                <div className="style-card-image">
                                    <PersonIcon /> 
                                </div>
                                <p>{style.name}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="headshot-step">
                    <div className="step-number">3</div>
                    <h2>Generate Your Headshot</h2>
                     {error && <p className="headshot-error">{error}</p>}
                    <button 
                        className="generate-headshot-btn"
                        onClick={handleGenerate}
                        disabled={!selfie || !selectedStyle || isLoading || !hasSelectedApiKey}
                    >
                        <ExploreIcon /> Generate Headshot
                    </button>
                    {(!selfie || !selectedStyle) && <p className="generate-status">Upload an image and select a style to continue.</p>}
                    {!hasSelectedApiKey && (
                        <div className="api-key-prompt rp-api-key-prompt">
                            <p>A Project API Key is required to generate headshots.</p>
                            <button onClick={handleSelectApiKey}>Select Project API Key</button>
                        </div>
                    )}
                </section>
                
                <footer className="headshot-footer">
                    Powered by Gemini
                </footer>
            </div>
        </div>
    );
};