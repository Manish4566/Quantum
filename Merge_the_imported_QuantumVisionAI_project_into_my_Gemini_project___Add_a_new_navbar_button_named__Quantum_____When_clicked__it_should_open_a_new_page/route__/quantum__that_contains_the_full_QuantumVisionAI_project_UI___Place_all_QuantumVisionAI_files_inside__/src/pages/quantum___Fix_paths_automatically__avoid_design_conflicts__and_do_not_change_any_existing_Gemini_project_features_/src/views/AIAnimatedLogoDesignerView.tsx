import React, { useState, useEffect } from "react";
import ai from "../utils/api";
import { Type } from "@google/genai";
import { DownloadIcon, ExploreIcon, LoadingSpinnerIcon } from "../components/Icons";

export const AIAnimatedLogoDesignerView: React.FC = () => {
    const [description, setDescription] = useState('');
    const [aspectRatio, setAspectRatio] = useState('1:1');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isRevealed, setIsRevealed] = useState(false);

    const aspectRatios = ['1:1', '4:3', '3:4', '16:9', '9:16'];

    const handleGenerate = async () => {
        if (!description.trim()) {
            setError("Please describe your company and logo idea first.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);
        setIsRevealed(false);

        try {
            // Step 1: Generate a detailed prompt for the image model
            const creativePrompt = `Based on the following company description, create a single, detailed, and effective prompt for an AI image generator to design a professional logo. The prompt should specify a modern, minimalist, vector-style logo that is simple, memorable, and visually appealing. Do not include any text in the logo itself. Company Description: "${description.trim()}" The generated prompt should be a single paragraph.`;

            const promptGenResponse = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: creativePrompt,
            });

            const detailedPrompt = promptGenResponse.text;
            if (!detailedPrompt) {
                throw new Error("The AI failed to generate a creative prompt from your description. Please try wording it differently.");
            }
            
            // Step 2: Generate the image using the detailed prompt
            const imageGenResponse = await ai.models.generateImages({
                model: 'imagen-4.0-generate-001',
                prompt: detailedPrompt,
                config: {
                    numberOfImages: 1,
                    aspectRatio: aspectRatio as "1:1" | "3:4" | "4:3" | "9:16" | "9:16",
                },
            });

            const base64ImageBytes = imageGenResponse?.generatedImages?.[0]?.image?.imageBytes;
            if (!base64ImageBytes) {
                throw new Error("Image generation failed. The AI did not return an image. This might be due to a safety policy or an issue with the prompt. Please try again.");
            }

            setGeneratedImage(`data:image/png;base64,${base64ImageBytes}`);
            
        } catch (err) {
            console.error("Logo Generation Error:", err);
            const errorMessage = err instanceof Error ? err.message : "An unknown error occurred. Please try again later.";
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };
    
    useEffect(() => {
        if (generatedImage) {
            const timer = setTimeout(() => setIsRevealed(true), 100);
            return () => clearTimeout(timer);
        }
    }, [generatedImage]);

    return (
        <div className="ai-logo-designer-view">
            <div className="logo-designer-container">
                <header className="logo-designer-header">
                    <h1>AI Animated Logo Designer</h1>
                    <p>Turn your vision into a stunning, animated logo in seconds.</p>
                </header>

                <main className="logo-designer-form">
                    <div className="logo-form-group">
                        <label htmlFor="logo-description">1. Describe your company & logo idea</label>
                        <textarea
                            id="logo-description"
                            rows={4}
                            placeholder="e.g., 'A coffee shop named Cosmic Brew, using a planet with a coffee ring like Saturn. Minimalist, modern, with a touch of blue.'"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            disabled={isLoading}
                        />
                    </div>

                    <div className="logo-form-group">
                        <label>2. Choose an aspect ratio</label>
                        <div className="logo-aspect-ratios">
                            {aspectRatios.map(ratio => (
                                <button
                                    key={ratio}
                                    className={aspectRatio === ratio ? 'active' : ''}
                                    onClick={() => setAspectRatio(ratio)}
                                    disabled={isLoading}
                                >
                                    {ratio}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button className="generate-logo-btn" onClick={handleGenerate} disabled={isLoading}>
                        {isLoading ? (
                            <>
                                <LoadingSpinnerIcon />
                                <span>Generating...</span>
                            </>
                        ) : (
                            <>
                                <ExploreIcon />
                                <span>Generate Logo</span>
                            </>
                        )}
                    </button>
                </main>

                {error && (
                    <div className="logo-error-message">
                        <strong>Error:</strong> {error}
                    </div>
                )}
                
                {generatedImage && !isLoading && (
                    <section className="logo-result-container">
                        <h2>Your Animated Logo!</h2>
                        <div className="logo-result-image-wrapper">
                             <img 
                                src={generatedImage} 
                                alt="Generated AI Logo" 
                                className={isRevealed ? 'revealed' : ''}
                            />
                        </div>
                        <div className="logo-result-actions">
                            <a
                                href={generatedImage}
                                download="ai-generated-logo.png"
                                className="download-logo-btn"
                            >
                                <DownloadIcon />
                                <span>Download Logo</span>
                            </a>
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
};