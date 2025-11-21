
const functions = require("firebase-functions");
const { GoogleGenAI, Modality } = require("@google/genai");
const cors = require("cors")({ origin: true });

// Initialize Firebase Admin SDK to access environment configuration
require("firebase-admin").initializeApp();

// Access API key from environment configuration
// Run `firebase functions:config:set google.key="YOUR_API_KEY"` to set
const API_KEY = functions.config().google.key;
if (!API_KEY) {
  console.error("FATAL ERROR: Google API Key not found in function configuration.");
}
const ai = new GoogleGenAI({ apiKey: API_KEY });

/**
 * Cloud Function to generate an image from a text prompt.
 * Proxies the request to the Google AI API.
 */
exports.generateImage = functions.https.onRequest(async (req, res) => {
  cors(req, res, async () => {
    if (req.method !== "POST") {
      return res.status(405).send("Method Not Allowed");
    }

    try {
      const { prompt, aspectRatio = "1:1" } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required." });
      }

      const response = await ai.models.generateImages({
        model: "imagen-4.0-generate-001",
        prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: "image/jpeg",
          aspectRatio,
        },
      });

      if (!response.generatedImages || response.generatedImages.length === 0) {
        throw new Error("Image generation failed on the backend.");
      }

      const base64Image = response.generatedImages[0].image.imageBytes;
      res.status(200).json({ base64Image });
    } catch (error) {
      console.error("Error in generateImage function:", error);
      res.status(500).json({ error: error.message || "An unknown server error occurred." });
    }
  });
});


/**
 * Cloud Function to edit an image based on a text prompt.
 * Proxies the request to the Google AI API.
 */
exports.editImage = functions.https.onRequest(async (req, res) => {
    cors(req, res, async () => {
        if (req.method !== "POST") {
            return res.status(405).send("Method Not Allowed");
        }

        try {
            const { imagePart, prompt } = req.body;
            if (!imagePart || !prompt) {
                return res.status(400).json({ error: "Image data and prompt are required." });
            }

            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash-image",
                contents: {
                    parts: [
                        imagePart,
                        { text: prompt },
                    ],
                },
                config: {
                    responseModalities: [Modality.IMAGE],
                },
            });

            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    const base64Image = part.inlineData.data;
                    return res.status(200).json({ base64Image });
                }
            }

            throw new Error("Image editing failed to produce an image on the backend.");
        } catch (error) {
            console.error("Error in editImage function:", error);
            res.status(500).json({ error: error.message || "An unknown server error occurred." });
        }
    });
});

