import { GoogleGenAI, GenerateContentResponse, Modality, Type } from "@google/genai";
import type { AIStudio } from '../types';

const getAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- UTILS ---
export const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

const urlToGenerativePart = async (url: string) => {
    const response = await fetch(url);
    const blob = await response.blob();
    const reader = new FileReader();
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(blob);
    });
    return {
        inlineData: { data: await base64EncodedDataPromise, mimeType: blob.type },
    };
};

// --- IMAGE GENERATION (via Backend) ---
const generateImage = async (prompt: string, aspectRatio: string = "1:1"): Promise<string> => {
  const res = await fetch("/generateImage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, aspectRatio }),
  });

  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data.error || "Failed to generate image from backend.");
  }
  
  if (!data.base64Image) {
      throw new Error("Backend did not return an image.");
  }

  return `data:image/jpeg;base64,${data.base64Image}`;
};

// --- IMAGE EDITING (via Backend) ---
const editImage = async (baseImage: File | string, prompt: string): Promise<string> => {
    // Re-use existing utility to convert file/url to the generative part format
    const imagePart = typeof baseImage === 'string' 
        ? await urlToGenerativePart(baseImage)
        : await fileToGenerativePart(baseImage);

    const res = await fetch("/editImage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imagePart, prompt }),
    });

    const data = await res.json();
    if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to edit image from backend.");
    }
    
    if (!data.base64Image) {
        throw new Error("Backend did not return an edited image.");
    }
    
    // The Gemini vision model typically returns PNG
    return `data:image/png;base64,${data.base64Image}`;
};


// --- EXISTING TOOL-SPECIFIC SERVICES ---

// Part 1 Tools
export const generateThoughtToImage = async (prompt: string): Promise<string> => {
  return generateImage(prompt, "1:1");
};

export const generateMultiStyleFusion = async (prompt: string): Promise<string> => {
    const fusionPrompt = `Create a single, cohesive image that is a fusion of multiple artistic styles as described: "${prompt}". The final result should be a seamless blend, not a collage.`;
    return generateImage(fusionPrompt, "4:3");
};

export const editWithPixelSurgery = async (image: File | string, instructions: string): Promise<string> => {
    const prompt = `Perform a precise edit on this image based on the following instructions. Only change what is requested. Instructions: "${instructions}"`;
    return editImage(image, prompt);
};

export const generateRealitySwitch = async (image: File | string, switchInstruction: string): Promise<string> => {
    const prompt = `Transform the reality of this image. Apply this change: "${switchInstruction}". For example, 'turn day to night' or 'change sunny to rainy'.`;
    return editImage(image, prompt);
};

export const generateStoryToScene = async (story: string): Promise<string[]> => {
    const ai = getAiClient();
    const scenePrompt = `Read the following story and break it down into 3-5 distinct, visually interesting key scenes. For each scene, write a detailed, one-paragraph prompt for an AI image generator. The prompt should describe the setting, characters, mood, and action. Return a JSON array of objects, where each object has a "scene_description" and "image_prompt" key.
    
    Story: """${story}"""`;
    
    const sceneResponse = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: scenePrompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        scene_description: { type: Type.STRING },
                        image_prompt: { type: Type.STRING }
                    }
                }
            }
        }
    });

    const scenePrompts = JSON.parse(sceneResponse.text);
    if (!Array.isArray(scenePrompts)) {
        throw new Error("Could not parse story into scenes.");
    }
    
    const imagePromises = scenePrompts.map(p => generateImage(p.image_prompt, "16:9"));
    return Promise.all(imagePromises);
};

export const generateWithMemoryAwareCharacter = async (character: string, scene: string, referenceImage?: File): Promise<string> => {
    if (referenceImage) {
        const ai = getAiClient();
        const imagePart = await fileToGenerativePart(referenceImage);
        const prompt = `This is a reference image for a character. The character is described as: "${character}". Generate a new image of THIS EXACT character in the following scene: "${scene}". Maintain perfect consistency with the character's appearance from the reference image.`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro', // Using pro for better consistency
            contents: { parts: [imagePart, { text: prompt }] },
        });

        const imageGenPrompt = response.text;
        return generateImage(imageGenPrompt, "1:1");

    } else {
        const prompt = `Generate an image of a character described as: "${character}". Place them in this scene: "${scene}".`;
        return generateImage(prompt, "1:1");
    }
};

export const generateWithConsciousComposition = async (elements: string, rule: string): Promise<string> => {
    const prompt = `Create a visually stunning, well-composed digital painting. The scene must contain the following elements: ${elements}. The entire composition must strictly adhere to the artistic principle of "${rule}".`;
    return generateImage(prompt, "16:9");
};


export const generateWithNeuralImagination = async (vaguePrompt: string): Promise<string> => {
  const detailedPrompt = `An ultra-futuristic AI receives the abstract concept: "${vaguePrompt}". It interprets this concept and generates a hyper-detailed, photorealistic image. The AI must first internally define a scene, lighting, color palette, camera angle, and symbolism. Then, based on its own internal, highly creative interpretation, it will generate the image. The final image should be a masterpiece of digital art, evocative and profound. For example, if the concept is "cosmic loneliness", the AI might imagine a lone astronaut on a crystalline asteroid, with the nebulae reflecting in their helmet, a single dying star in the distance. Generate the image for: "${vaguePrompt}".`;
  return generateImage(detailedPrompt, "16:9");
};

export const generateReality = async (concept: string): Promise<{ description: string; imageUrl: string }> => {
  const ai = getAiClient();
  const descriptionPrompt = `You are a world-building AI. Based on the core concept "${concept}", describe a completely new, fictional world. Your description must include details about: 1. **Unique Physics:** How do the laws of nature differ? 2. **Culture & Society:** What are the dominant cultures, social structures, and traditions? 3. **Evolution & Biology:** What kind of creatures and ecosystems exist? 4. **Architecture:** What do their buildings and cities look like? 5. **Atmosphere & Weather:** What is the sky like? What are the weather patterns? Return only the detailed description.`;
  const descResponse = await ai.models.generateContent({ model: 'gemini-2.5-pro', contents: descriptionPrompt });
  const description = descResponse.text;
  const imagePrompt = `Based on the following world description, generate a stunning, wide-angle, hyper-photorealistic digital painting of a major city or significant landscape in this world. World Description: ${description}`;
  const imageUrl = await generateImage(imagePrompt, "16:9");
  return { description, imageUrl };
};


export const generateQuantumShifts = async (basePrompt: string, count: number = 10): Promise<string[]> => {
  const universeModifiers = ["where gravity is inverted", "made entirely of flowing, liquid light", "where time flows backwards for organic matter", "built on fractal geometry and impossible shapes", "where sound has color and form", "existing in a 4th spatial dimension", "where flora is crystalline and fauna is mechanical", "powered by captured black holes", "where emotions manifest as physical weather patterns", "a universe that is a single, planet-sized biological organism",];
  const promises = Array.from({ length: Math.min(count, universeModifiers.length) }).map((_, i) => {
    const prompt = `Generate a variation of the following scene in a parallel universe: "${basePrompt}". This specific universe is one "${universeModifiers[i]}". Maintain the core subject but reimagine everything through this new cosmic law.`;
    return generateImage(prompt, "1:1");
  });
  return Promise.all(promises);
};

export const generateWithEmotion = async (emotion: string): Promise<string> => {
  const prompt = `Generate a full, immersive environmental scene that is the pure embodiment of the emotion: "${emotion}". Do not show any people or faces. The entire world—its geometry, lighting, color palette, atmosphere, and textures—must be a visual metaphor for this feeling. For example, 'Joy' might be a sun-drenched valley with floating, glowing islands and waterfalls of light. 'Melancholy' could be a silent, fog-shrouded city of towering, dark glass structures where rain falls upwards. Create the world for "${emotion}".`;
  return generateImage(prompt, "16:9");
};

export const generateHybridReality = async (file1: File, file2: File): Promise<string> => {
  const ai = getAiClient();
  const part1 = await fileToGenerativePart(file1);
  const part2 = await fileToGenerativePart(file2);
  const prompt = `Analyze the two images provided. Image 1: What are its core concepts, aesthetics, and implied world rules? Image 2: What are its core concepts, aesthetics, and implied world rules? Now, create a prompt for a new image that represents a true hybrid of these two realities. It must not be a simple collage or overlay. It should be a new, cohesive universe that logically fuses the fundamental properties of both worlds. For instance, if one image shows a futuristic cyberpunk city and the other a magical fantasy forest, the hybrid could be a city where skyscrapers are ancient, living trees infused with neon and technology. Return ONLY the detailed prompt for the new image.`;
  const promptGenResponse = await ai.models.generateContent({
    model: 'gemini-2.5-pro',
    contents: { parts: [part1, part2, { text: prompt }] },
  });
  const hybridPrompt = promptGenResponse.text;
  return generateImage(hybridPrompt, "4:3");
};

export const generateLivingPhoto = async (prompt: string, onProgress: (message: string) => void): Promise<string> => {
  onProgress("Checking API Key...");
  const hasKey = await window.aistudio.hasSelectedApiKey();
  if (!hasKey) {
    onProgress("Please select your API key to generate video.");
    await window.aistudio.openSelectKey();
  }
  
  onProgress("Initializing video generation engine...");
  const ai = getAiClient();
  const animationPrompt = `Animate this scene: "${prompt}". This is a 'living photo'. Add subtle, realistic motion: a gentle breeze rustling leaves, clouds drifting slowly, light glinting off surfaces, water rippling. The motion should be mesmerizing and infinitely loopable.`;

  let operation;
  try {
    operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: animationPrompt,
      config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '16:9' }
    });
  } catch(e: any) {
    if (e.message.includes("Requested entity was not found")) {
      onProgress("API Key not found or invalid. Please select your key again.");
      await window.aistudio.openSelectKey();
      throw new Error("Please try generating again with the new key.");
    }
    throw e;
  }
  
  onProgress("Your request is in the queue... This may take a few minutes.");
  let pollCount = 0;
  while (!operation.done) {
    pollCount++;
    onProgress(`Processing... [${pollCount * 10}s elapsed] The AI is rendering the flow of time.`);
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) { throw new Error("Video generation completed but no download link was found."); }

  onProgress("Fetching generated video...");
  const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  if (!videoResponse.ok) { throw new Error("Failed to download the generated video."); }
  const videoBlob = await videoResponse.blob();
  return URL.createObjectURL(videoBlob);
};

export const generateSymbolicArt = async (feeling: string): Promise<string> => {
    const prompt = `Create a profound, symbolic, and surreal piece of digital art representing the complex human feeling: "${feeling}". The style should be reminiscent of symbolic painters like Frida Kahlo or Salvador Dalí, but with a modern, digital aesthetic. The key is to insert subtle, hidden symbolic objects that represent the nuances of the feeling. For instance, for 'bittersweet nostalgia', you could include a melting clock draped over a blooming, thorny rose. Generate a powerful visual metaphor for "${feeling}".`;
    return generateImage(prompt, "3:4");
};

export const generateDream = async (dreamDescription: string): Promise<string> => {
    const prompt = `Recreate a dream world based on this user's description. The image must adhere to dream-physics. The final output should be hyper-photorealistic but depict a surreal scene. Key elements to include: impossible geometry (like Escher), objects floating without cause, a hazy, ethereal atmosphere, and shifts in scale. User's Dream: "${dreamDescription}"`;
    return generateImage(prompt, "4:3");
};

export const generateSceneExpansion = async (basePrompt: string, direction: 'up' | 'down' | 'left' | 'right'): Promise<string> => {
    const prompt = `Imagine a photorealistic scene described as: "${basePrompt}". Now, expand the view of this scene to the ${direction}. What would be just beyond the original frame? Generate a new image that seamlessly continues the original scene in that direction, maintaining the exact same style, lighting, time of day, and atmosphere.`;
    return generateImage(prompt, "16:9");
};

export const analyzeAndGenerateWithPersonality = async (history: string[], newPrompt: string): Promise<{ apc: string; imageUrl: string }> => {
  const ai = getAiClient();
  const analysisPrompt = `Analyze the following user prompt history to determine their unique aesthetic preference. History: ${history.join(", ")}. Based on this, define a unique "Art Personality Code" (APC) for them. The APC should be a creative, descriptive phrase, like 'Quantum Baroque' or 'Neon-Noir Impressionism' or 'Organic Cybernetics'. Return ONLY the Art Personality Code phrase.`;
  const apcResponse = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: analysisPrompt });
  const apc = apcResponse.text.trim();
  const imagePrompt = `Generate a hyper-photorealistic image for the prompt: "${newPrompt}". The image must be rendered in the specific and unique art style defined by this Art Personality Code (APC): "${apc}".`;
  const imageUrl = await generateImage(imagePrompt, "1:1");
  return { apc, imageUrl };
};

// --- NEW VISION INTELLIGENCE SERVICES ---
const analyzeWithVision = async (prompt: string, images: File[], schema: any): Promise<any> => {
  const ai = getAiClient();
  const imageParts = await Promise.all(images.map(fileToGenerativePart));
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-pro',
    contents: { parts: [...imageParts, { text: prompt }] },
    config: {
      responseMimeType: "application/json",
      responseSchema: schema,
    },
  });

  return JSON.parse(response.text);
};


export const analyzeObjectMemory = (image1: File, image2: File) => {
  const prompt = `Analyze the two images provided. Image 1 is the 'before' scene and Image 2 is the 'after' scene. Identify all objects in both scenes. Create a detailed report of the differences. Specifically, list all objects that are missing from Image 2, all new objects that have been added to Image 2, and any objects that have moved or changed their state.`;
  const schema = {
    type: Type.OBJECT,
    properties: {
      summary: { type: Type.STRING },
      missing_objects: { type: Type.ARRAY, items: { type: Type.STRING } },
      added_objects: { type: Type.ARRAY, items: { type: Type.STRING } },
      changed_objects: { 
        type: Type.ARRAY, 
        items: {
          type: Type.OBJECT,
          properties: {
            object: { type: Type.STRING },
            change_description: { type: Type.STRING }
          }
        }
      }
    }
  };
  return analyzeWithVision(prompt, [image1, image2], schema);
};

export const detectDamage = (image: File) => {
  const prompt = `Act as a professional damage inspector. Analyze the provided image for any physical damage such as cracks, dents, scratches, rust, or breaks. Provide a report listing each identified damage point, its location, a severity score from 1 (minor) to 10 (critical), and a brief suggestion for repair.`;
  const schema = {
    type: Type.OBJECT,
    properties: {
      overall_assessment: { type: Type.STRING },
      detected_damages: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            damage_type: { type: Type.STRING },
            location: { type: Type.STRING },
            severity_score: { type: Type.NUMBER },
            repair_suggestion: { type: Type.STRING }
          }
        }
      }
    }
  };
  return analyzeWithVision(prompt, [image], schema);
};

export const generateBlueprint = async (image: File): Promise<{ analysis: any; blueprintUrl: string }> => {
    const ai = getAiClient();
    const imagePart = await fileToGenerativePart(image);
    
    const analysisPrompt = `Analyze the attached image of a room/building/object. Describe its layout, key features, and estimate its primary dimensions in meters. Provide a concise summary.`;
    const analysisResponse = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: { parts: [imagePart, { text: analysisPrompt }] },
    });
    const analysis = { summary: analysisResponse.text };

    const blueprintPrompt = `Based on the following description of a scene, create a clean, professional, black-and-white 2D architectural blueprint-style drawing of it. Description: "${analysis.summary}"`;
    const blueprintUrl = await generateImage(blueprintPrompt, "16:9");

    return { analysis, blueprintUrl };
};

export const rebuildScene = (image: File) => editImage(image, "Restore this old, blurry, or damaged photo to a high-quality, complete, and clear version. Fix any tears, scratches, or missing parts.");
export const transferStyle = (image: File, style: string) => editImage(image, `Completely transform this image by recreating it in an extreme ${style} style. The final result should look like it was originally created in this aesthetic.`);
export const splitAndMerge = (subject: File, background: File) => editImage(background, `Take the main subject from the provided reference image and seamlessly place it into this background. Match the lighting, shadows, and perspective to make it look realistic.`);

export const solveRealWorldMath = (image: File, question: string) => {
  const prompt = `Analyze the provided image to answer the following question: "${question}". Use the visual information in the image to perform calculations. Provide the formula you used, the steps of your calculation, and the final answer.`;
  const schema = {
    type: Type.OBJECT,
    properties: {
      question: { type: Type.STRING },
      formula: { type: Type.STRING },
      steps: { type: Type.STRING },
      answer: { type: Type.STRING },
      confidence: { type: Type.STRING }
    }
  };
  return analyzeWithVision(prompt, [image], schema);
};

export const scanEmotions = (image: File) => {
  const prompt = `Analyze the faces of the people in this image. For each person, provide an assessment of their likely primary emotion (e.g., Joy, Sadness, Surprise), a confidence score for that assessment, and a brief note on the micro-expressions that support your conclusion.`;
  const schema = {
    type: Type.OBJECT,
    properties: {
      scene_mood: { type: Type.STRING },
      people: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            person_id: { type: Type.NUMBER },
            primary_emotion: { type: Type.STRING },
            confidence_score: { type: Type.NUMBER },
            indicators: { type: Type.STRING }
          }
        }
      }
    }
  };
  return analyzeWithVision(prompt, [image], schema);
};

export const createProductMockups = async (image: File): Promise<string[]> => {
  const ai = getAiClient();
  const imagePart = await fileToGenerativePart(image);
  const prompt = `The attached image is of a product. Generate a creative name and a short, catchy marketing slogan for it.`;
  const nameResponse = await ai.models.generateContent({
    model: 'gemini-2.5-pro',
    contents: { parts: [imagePart, { text: prompt }] },
  });
  const productNameAndSlogan = nameResponse.text;

  const prompts = [
    `Create a clean, professional logo for a product with the following name and slogan: ${productNameAndSlogan}. The logo should be on a plain white background.`,
    `Design modern, attractive product packaging for a product named: ${productNameAndSlogan}. Show the packaging from a 3/4 angle.`,
    `Create a photorealistic 3D render of the product in the provided image. Place it in a studio setting with professional lighting.`
  ];
  const imagePromises = prompts.map(p => generateImage(p, "1:1"));
  return Promise.all(imagePromises);
};

export const generateCodeFromVision = async (image: File, framework: 'React' | 'HTML/CSS' | 'Flutter'): Promise<string> => {
    const ai = getAiClient();
    const imagePart = await fileToGenerativePart(image);
    const prompt = `Analyze the provided UI screenshot. Write complete, production-ready ${framework} code to replicate this design. Include any necessary components, styling, and structure. The code should be fully functional. Only return the code itself.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: { parts: [imagePart, { text: prompt }] },
    });
    return response.text;
};

export const detectRisk = (image: File) => {
    const prompt = `Act as a safety inspector. Analyze the image for any potential risks, hazards, or suspicious activities. Do not identify any people. Provide a list of potential issues, their location in the image, and a suggested mitigation action for each.`;
    const schema = {
      type: Type.OBJECT,
      properties: {
        overall_risk_level: { type: Type.STRING, description: "e.g., Low, Medium, High" },
        potential_risks: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              risk_description: { type: Type.STRING },
              location: { type: Type.STRING },
              mitigation: { type: Type.STRING }
            }
          }
        }
      }
    };
    return analyzeWithVision(prompt, [image], schema);
};

export const detectFraud = (image: File) => {
    const prompt = `Analyze the provided image (which could be a QR code, screenshot, or ID card) for any signs of digital forgery, tampering, or fraud. Provide an overall authenticity score from 0% to 100% and list any specific indicators of fraud you find.`;
    const schema = {
      type: Type.OBJECT,
      properties: {
        authenticity_score: { type: Type.NUMBER },
        assessment_summary: { type: Type.STRING },
        fraud_indicators: { type: Type.ARRAY, items: { type: Type.STRING } }
      }
    };
    return analyzeWithVision(prompt, [image], schema);
};
