/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import express from "express";
import { createServer } from "http";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { ZONES } from "./src/constants.ts";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Initialize Gemini AI client on the server
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Rich land-based default landmarks in each division for flawless user experience during full api outages
const FALLBACK_LOCATIONS = {
  global: [
    { lat: 48.8584, lng: 2.2945, message: "I'm near an iron lady with a stunning view of Paris!" },
    { lat: 40.7580, lng: -73.9855, message: "I'm surrounded by bright billboards and yellow cabs in a city that never sleeps!" },
    { lat: 35.6595, lng: 139.7005, message: "I'm standing at one of the busiest pedestrian crossings in the world!" },
    { lat: -33.8568, lng: 151.2153, message: "I'm admiring sails on the harbor under the Southern Cross!" },
    { lat: 41.8902, lng: 12.4922, message: "I'm chilling out in a magnificent ancient amphitheater where gladiators once fought!" },
    { lat: 29.9792, lng: 31.1342, message: "I'm gazing up at the oldest of the Seven Wonders of the Ancient World in the desert dunes!" }
  ],
  landmarks: [
    { lat: 48.8584, lng: 2.2945, message: "I'm near an iron lady with a stunning view of Paris!" },
    { lat: 40.7580, lng: -73.9855, message: "I'm surrounded by bright billboards and yellow cabs in a city that never sleeps!" },
    { lat: 35.6595, lng: 139.7005, message: "I'm standing at one of the busiest pedestrian crossings in the world!" },
    { lat: -33.8568, lng: 151.2153, message: "I'm admiring sails on the harbor under the Southern Cross!" },
    { lat: 41.8902, lng: 12.4922, message: "I'm chilling out in a magnificent ancient amphitheater where gladiators once fought!" },
    { lat: -22.9519, lng: -43.2105, message: "I'm looking down at Copacabana beach from the top of Corcovado mountain!" }
  ],
  europe: [
    { lat: 51.5055, lng: -0.0754, message: "I'm resting on a famous river Thames bridge that can raise its roadways!" },
    { lat: 48.1374, lng: 11.5755, message: "I'm listening to a glockenspiel in the heart of Bavaria!" },
    { lat: 37.9715, lng: 23.7269, message: "I'm exploring the birthplace of democracy high above Athens!" },
    { lat: 52.3731, lng: 4.8926, message: "I'm near canals, bicycles, and a royal palace in a historic square!" },
    { lat: 41.4036, lng: 2.1744, message: "I'm marveling at a famous masterwork of architecture that's still being built!" }
  ],
  north_america: [
    { lat: 37.8309, lng: -122.4798, message: "I'm enjoying the ocean breeze at a viewpoint of a famous international orange suspension bridge!" },
    { lat: 49.3018, lng: -123.1411, message: "I'm strolling through a massive evergreen park surrounded by water in Canada!" },
    { lat: 19.4326, lng: -99.1332, message: "I'm standing in one of the largest public plazas in the world, with a massive cathedral nearby!" },
    { lat: 41.8827, lng: -87.6227, message: "I'm looking at my reflection in a giant metallic bean!" },
    { lat: 38.8893, lng: -77.0502, message: "I'm looking out over a reflective pool towards a giant obelisk!" }
  ],
  asia_south_pacific: [
    { lat: 1.2828, lng: 103.8609, message: "I'm standing near a massive boat-shaped sky park spanning three towers!" },
    { lat: 27.1751, lng: 78.0421, message: "I'm gazing at a magnificent white marble mausoleum built out of love!" },
    { lat: 13.7500, lng: 100.4913, message: "I'm surrounded by golden spires and beautiful temples in the heart of Thailand!" },
    { lat: -36.8485, lng: 174.7633, message: "I'm looking out over the city of sails from a massive tower peak!" },
    { lat: -37.8180, lng: 144.9691, message: "I'm sitting on the steps of a creative and modern civic center down under!" }
  ],
  north_pacific: [
    { lat: 21.2764, lng: -157.8282, message: "I'm relaxing under a palm tree in a beautiful island paradise!" },
    { lat: 35.6586, lng: 139.7454, message: "I'm looking at a bright orange and white radio tower inspired by the Eiffel Tower!" },
    { lat: 61.2181, lng: -149.9003, message: "I'm surrounded by majestic snow-topped mountain peaks in the far north!" },
    { lat: 43.1198, lng: 131.8869, message: "I'm standing near the terminus of the famous Trans-Siberian Railway!" }
  ]
};

function getRandomFallback(zoneId: string): { lat: number; lng: number; message: string } {
  const fallbackList = FALLBACK_LOCATIONS[zoneId as keyof typeof FALLBACK_LOCATIONS] || FALLBACK_LOCATIONS.global;
  const randomIndex = Math.floor(Math.random() * fallbackList.length);
  return fallbackList[randomIndex];
}

// Durable api caller with retry parameters & automatic fallback model routing
async function generateContentWithFallback(params: any): Promise<any> {
  const modelsToTry = ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-flash-latest"];
  let lastError: any = null;

  for (const modelName of modelsToTry) {
    let attempts = 2;
    while (attempts > 0) {
      try {
        console.log(`[Gemini SDK] Trying ${modelName} (${attempts} attempts left)...`);
        const response = await ai.models.generateContent({
          ...params,
          model: modelName,
        });
        return response;
      } catch (err: any) {
        lastError = err;
        console.warn(`[Gemini SDK] Attempt failed for model ${modelName}. Status: ${err.status}. Error:`, err.message || err);
        
        const isTransient = err.status === 503 || err.status === 429 || 
                            (err.message && (err.message.includes("503") || err.message.includes("429") || err.message.includes("high demand") || err.message.includes("temporary")));
        if (isTransient && attempts > 1) {
          console.log("[Gemini SDK] Retrying transient error in 800ms...");
          await new Promise(resolve => setTimeout(resolve, 800));
        }
        attempts--;
      }
    }
  }

  throw lastError || new Error("All Gemini models failed to generate content.");
}

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const PORT = 3000;

  // Add JSON body parser middleware for POST requests
  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Server-side Gemini Hiding Logic
  app.post("/api/gemini/hide", async (req, res) => {
    const { zoneId } = req.body;
    try {
      const zone = ZONES[zoneId as keyof typeof ZONES] || ZONES.global;
      const bounds = zone.bounds;
      
      let prompt = `You are playing a game of GeoGuesser/Hide and Seek. You need to pick a hiding spot within the following zone: ${zone.name}.`;
      if (bounds) {
        prompt += ` The bounds are roughly: North ${bounds.north}, South ${bounds.south}, East ${bounds.east}, West ${bounds.west}.`;
      }
      prompt += ` Crucial constraint: You MUST select a coordinate that is strictly on LAND. Avoid oceans, seas, bays, large lakes, gulfs, or any other water bodies. Prioritize locations with rich photography or Google Street View/Photo Sphere coverage, such as near landmarks, popular tourist places, inside major cities, towns, commercial streets, historic sites, public parks, or notable landmarks. Do not place your location in water or in barren uninhabited terrain without Street View or photos. Return ONLY a JSON object with 'lat', 'lng', and 'message' properties. The 'message' should be a cryptic but playful and cheeky hint about where you are hiding. Have fun with it!`;

      const response = await generateContentWithFallback({
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              lat: { type: Type.NUMBER },
              lng: { type: Type.NUMBER },
              message: { type: Type.STRING }
            },
            required: ["lat", "lng", "message"]
          }
        }
      });

      const text = response.text;
      if (text) {
        const data = JSON.parse(text);
        return res.json({
          lat: data.lat,
          lng: data.lng,
          message: data.message || "I'm hiding somewhere in this zone! Come find me!"
        });
      }
      throw new Error("Empty response or text from Gemini");
    } catch (error) {
      console.error("Error in /api/gemini/hide, executing high-quality landmark override:", error);
      const randFallback = getRandomFallback(zoneId);
      return res.json({
        lat: randFallback.lat,
        lng: randFallback.lng,
        message: randFallback.message + " (Hiding under emergency offline radar!)"
      });
    }
  });

  // Server-side Gemini Hinting Logic
  app.post("/api/gemini/hint", async (req, res) => {
    try {
      const { zoneId, hiderLocation, previousGuesses } = req.body;
      const zone = ZONES[zoneId as keyof typeof ZONES] || ZONES.global;
      
      let prompt = `You are hiding at latitude ${hiderLocation.lat}, longitude ${hiderLocation.lng} in ${zone.name}.`;
      prompt += ` The seeker has made ${previousGuesses.length} guesses so far.\n`;
      previousGuesses.forEach((g: any, i: number) => {
        prompt += `Guess ${i + 1} was ${g.distance.toFixed(2)} km away.\n`;
      });
      prompt += `Provide a short, cryptic, playful, and cheeky hint to help them find you. Do not give away the exact location. Have fun taunting them a little bit! Return ONLY a JSON object with a 'hint' property.`;

      const response = await generateContentWithFallback({
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              hint: { type: Type.STRING }
            },
            required: ["hint"]
          }
        }
      });

      const text = response.text;
      if (text) {
        const data = JSON.parse(text);
        return res.json({
          hint: data.hint || "Keep looking! You'll never find me!"
        });
      }
      throw new Error("Empty hint response from Gemini");
    } catch (error) {
      console.error("Error in /api/gemini/hint:", error);
      const hintFallbacks = [
        "You're getting warmer... or staying frozen! Give it another shot!",
        "Check your cardinal directions carefully - look at the compass dial!",
        "Not bad, but you're going to have to guess again to pinpoint my coordinates!",
        "I can see you looking... but you're still a bit off track!"
      ];
      const randomHint = hintFallbacks[Math.floor(Math.random() * hintFallbacks.length)];
      return res.json({
        hint: randomHint
      });
    }
  });

  app.get("/api/streetview", async (req, res) => {
    try {
      const { lat, lng, key } = req.query;
      if (!lat || !lng || !key) {
        return res.status(400).json({ error: "Missing lat, lng, or key" });
      }
      const url = `https://maps.googleapis.com/maps/api/streetview?size=600x400&location=${lat},${lng}&key=${key}`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch image: ${response.statusText}`);
      }
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const base64 = buffer.toString("base64");
      res.json({ base64 });
    } catch (error) {
      console.error("Error fetching streetview:", error);
      res.status(500).json({ error: "Failed to fetch streetview image" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production static serving (if needed later)
    app.use(express.static(path.join(__dirname, "dist")));
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
