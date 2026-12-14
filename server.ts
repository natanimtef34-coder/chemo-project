import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/professor/ask', async (req, res) => {
    const { question, labContext } = req.body ?? {};
    if (typeof question !== 'string' || !question.trim()) {
      res.status(400).json({ error: 'Question is required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);

      const contextText = labContext
        ? `Current Workbench State: Contents=[${(labContext.contents || []).join(', ')}], Phase=${labContext.phase}, Temp=${labContext.temperature}°C, Vol=${labContext.volumeMl}mL, Mass=${labContext.massG}g, pH=${labContext.pH}, LastProduct=${labContext.lastProductFormula}.`
        : '';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `${contextText}\n\nStudent Question: ${question}`,
        config: {
          systemInstruction:
            'You are Professor Manuhe, a rigorous chemistry lab mentor. Answer concisely (2-4 sentences) with balanced chemical equations, safety wash-down/neutralization guidance when relevant, molecular bonding context, or precision vs accuracy insights.',
        },
      });
      clearTimeout(timeout);

      res.json({ answer: response.text || 'No response generated.' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upstream AI error';
      res.status(502).json({ error: msg });
    }
  });

  app.post('/api/professor/quiz', async (req, res) => {
    const { seenIds = [], topic = 'General Chemistry & Lab Safety' } = req.body ?? {};
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate one fresh multiple-choice chemistry laboratory question on "${topic}" (avoiding prior IDs: ${JSON.stringify(seenIds)}). Include stoichiometry, molecular bonding, element natural occurrence/extraction, acid-base neutralization, or precision vs accuracy.`,
        config: {
          systemInstruction: 'Return strict JSON matching the schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              topic: { type: Type.STRING },
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              correctIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text || '{}').trim());
      if (
        !parsed.question ||
        !Array.isArray(parsed.options) ||
        parsed.options.length < 2
      ) {
        res.status(502).json({ error: 'Invalid quiz payload.' });
        return;
      }

      res.json({
        id: `ai-${Date.now()}`,
        topic: parsed.topic || topic,
        question: parsed.question,
        options: parsed.options.slice(0, 4),
        correctIndex: Math.max(0, Math.min(3, Number(parsed.correctIndex) || 0)),
        explanation: parsed.explanation || 'Review stoichiometry and safety principles.',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Quiz generation failed';
      res.status(502).json({ error: msg });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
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
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`3D Virtual Chemistry Laboratory server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
