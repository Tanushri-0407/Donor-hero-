import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // Application specific logging, throwing an error, or other logic here
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json()); // Enable JSON body parsing

  // Initialize GoogleGenAI for server-side API calls
  const geminiApiKey = process.env.GEMINI_API_KEY;
  if (!geminiApiKey) {
    console.error('GEMINI_API_KEY environment variable is not set.');
    process.exit(1); // Exit if API key is missing
  }
  const ai = new GoogleGenAI({ apiKey: geminiApiKey });

  // API route to search for blood donation centers
  app.get('/api/blood-centers-search', async (req, res) => {
    const { city } = req.query;
    if (!city) {
      return res.status(400).json({ error: 'City query parameter is required.' });
    }

    try {
      const prompt = `List blood donation centers in ${city}. Provide their names and addresses.`;
      const response = await ai.models.generateContent({
        model: 'gemini-flash-latest',
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const textOutput = response.text;
      // A very basic heuristic to parse names and addresses from the text output
      // This would need to be more robust for production
      const centers = textOutput?.split('\n').filter(line => line.trim() !== '').map(line => {
        const parts = line.split(':');
        if (parts.length >= 2) {
          return { name: parts[0].trim(), address: parts.slice(1).join(':').trim() };
        } else {
          return { name: line.trim(), address: 'Address not found' };
        }
      });

      res.json({ centers: centers || [] });

    } catch (error) {
      console.error('Google Search API error:', error.message, error.stack);
      res.status(500).json({ error: 'Failed to fetch blood donation centers.' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static('dist'));
    app.get('*', (req, res) => {
      res.sendFile('dist/index.html', { root: '.' });
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

try {
  startServer();
} catch (error) {
  console.error('Failed to start server:', error.message, error.stack);
  process.exit(1);
}
