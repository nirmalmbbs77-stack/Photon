import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured. Please check Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message: 'API key permission error. Please verify your API key in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message:
        'Rate limit or paid-tier quota reached. For nano-banana image generation, attach a billing-enabled key in Settings > Secrets.',
    };
  }
  return {
    status: 500,
    message: raw || 'Unexpected error communicating with Gemini.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  // 1. Poetic Editorial Title Generation (gemini-4-hydrogen)
  app.post('/api/gemini/title', async (req, res) => {
    try {
      const { imageBase64, mimeType, hint } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        hint?: string;
      };

      const ai = getGeminiClient();
      const parts: Array<{ text: string } | { inlineData: { data: string; mimeType: string } }> = [];

      if (imageBase64 && mimeType) {
        const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
        parts.push({
          inlineData: {
            data: cleanBase64,
            mimeType,
          },
        });
      }

      parts.push({
        text: `Compose one short, evocative, museum-editorial photograph title (2 to 4 words, Title Case, no quotation marks, no period) in the style of a fine-art monograph like "The Perfect Pose" or "Stillness After Dusk".${
          hint ? ` Context: ${hint}` : ''
        }`,
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction:
            'You are an editorial art director naming fine-art photographs for a minimalist dark-mode gallery called Photon. Reply ONLY with the 2 to 4 word title.',
        },
      });

      const title = (response.text ?? '')
        .trim()
        .replace(/^["'“”]+|["'“”]+$/g, '')
        .replace(/\.$/, '')
        .slice(0, 60);

      if (!title) {
        return res.status(502).json({ error: 'Model returned an empty title.' });
      }
      return res.json({ title });
    } catch (err) {
      const { status, message } = formatApiError(err);
      return res.status(status).json({ error: message });
    }
  });

  // 2. AI Mood & Color Curation (gemini-4-hydrogen with structured JSON)
  app.post('/api/gemini/curate', async (req, res) => {
    try {
      const { photos } = req.body as {
        photos?: Array<{ id: string; title: string; date: string; accentColor: string; moodHint?: string }>;
      };

      if (!Array.isArray(photos) || photos.length === 0) {
        return res.status(400).json({ error: 'No photos provided for curation.' });
      }

      const ai = getGeminiClient();
      const catalog = photos
        .map((p) => `- id:${p.id} | title:"${p.title}" | date:${p.date} | color:${p.accentColor} | notes:${p.moodHint ?? 'editorial'}`)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Group these gallery photographs into 4 poetic, cohesive mood & color aesthetic collections (such as "Warm Amber & Golden Hour", "Midnight Motion", "Minimalist Silhouettes", "Quiet Interiors"). Every photo ID should appear in at least one collection, and each collection should contain 3 to 8 photo IDs.\n\nPhotos:\n${catalog}`,
        config: {
          systemInstruction:
            'You are a world-class photography exhibition curator for Photon. Produce concise, atmospheric collection names and 1-sentence curatorial notes.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: 'Poetic collection title (2-4 words)' },
                subtitle: { type: Type.STRING, description: 'Concise 1-sentence atmospheric curatorial note' },
                accentColor: { type: Type.STRING, description: 'Hex color representing this mood collection' },
                photoIds: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Array of matching photo IDs from the provided list',
                },
              },
              required: ['name', 'subtitle', 'accentColor', 'photoIds'],
            },
          },
        },
      });

      const rawJson = (response.text ?? '[]').trim();
      const clusters = JSON.parse(rawJson);
      return res.json({ clusters });
    } catch (err) {
      const { status, message } = formatApiError(err);
      return res.status(status).json({ error: message });
    }
  });

  // 3. Create & Edit Images (gemini-nano-banana-3)
  app.post('/api/gemini/image', async (req, res) => {
    try {
      const { prompt, sourceImageBase64, sourceMimeType, aspectRatio, imageSize } = req.body as {
        prompt?: string;
        sourceImageBase64?: string;
        sourceMimeType?: string;
        aspectRatio?: string;
        imageSize?: string;
      };

      if (!prompt || !prompt.trim()) {
        return res.status(400).json({ error: 'Please provide a text prompt.' });
      }

      const ai = getGeminiClient();
      const parts: Array<{ text: string } | { inlineData: { data: string; mimeType: string } }> = [];

      if (sourceImageBase64 && sourceMimeType) {
        const cleanBase64 = sourceImageBase64.includes(',')
          ? sourceImageBase64.split(',')[1]
          : sourceImageBase64;
        parts.push({
          inlineData: {
            data: cleanBase64,
            mimeType: sourceMimeType,
          },
        });
      }

      parts.push({
        text: prompt.trim(),
      });

      const response = await ai.models.generateContent({
        model: 'gemini-nano-banana-3',
        contents: { parts },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio || '3:4',
            imageSize: imageSize || '1K',
          },
        },
      });

      let imageUrl: string | null = null;
      let captionText = '';

      for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.thought) continue;
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType ?? 'image/png';
          imageUrl = `data:${mime};base64,${part.inlineData.data}`;
        } else if (part.text) {
          captionText += part.text;
        }
      }

      if (!imageUrl) {
        return res.status(502).json({
          error: captionText || 'No image was returned by gemini-nano-banana-3.',
        });
      }

      return res.json({ imageUrl, caption: captionText.trim() });
    } catch (err) {
      const { status, message } = formatApiError(err);
      return res.status(status).json({ error: message });
    }
  });

  // 4. Multi-Turn Gemini Curator Chat (gemini-4-hydrogen)
  app.post('/api/gemini/chat', async (req, res) => {
    try {
      const { history, message, galleryContext } = req.body as {
        history?: Array<{ role: 'user' | 'model'; text: string }>;
        message?: string;
        galleryContext?: string;
      };

      if (!message || !message.trim()) {
        return res.status(400).json({ error: 'Message cannot be empty.' });
      }

      const ai = getGeminiClient();
      const formattedHistory = (history ?? []).map((item) => ({
        role: item.role,
        parts: [{ text: item.text }],
      }));

      const chat = ai.chats.create({
        model: 'gemini-4-hydrogen',
        history: formattedHistory,
        config: {
          systemInstruction: `You are Photon Curator, a discerning editorial photography curator, colorist, and visual memory archivist inside the Photon mobile gallery app. Help the user craft poetic titles, sequence visual stories, explore mood and ambient color palettes, and brainstorm photography and lighting ideas. Keep responses concise, refined, warm, and practical for mobile reading.${
            galleryContext ? `\n\nUser's current Photon gallery snapshot:\n${galleryContext}` : ''
          }`,
        },
      });

      const response = await chat.sendMessage({
        message: message.trim(),
      });

      const reply = (response.text ?? '').trim();
      if (!reply) {
        return res.status(502).json({ error: 'Curator returned an empty response.' });
      }
      return res.json({ reply });
    } catch (err) {
      const { status, message } = formatApiError(err);
      return res.status(status).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Photon server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Photon server:', err);
  process.exit(1);
});
