import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import { createServer as createViteServer } from 'vite';
import multer from 'multer';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';
import cookieParser from 'cookie-parser';
import { GoogleGenAI } from '@google/genai';

const app = express();
const port = 3000;
const upload = multer();

// Middleware
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';
const supabase = supabaseUrl ? createClient(supabaseUrl, supabaseKey) : null;

// API Router
const api = express.Router();

// Logging for API
api.use((req, res, next) => {
  console.log(`[API] ${req.method} ${req.url}`);
  next();
});

// Health checks
api.get('/health', (req, res) => res.json({ status: 'ok' }));
api.get('/ping', (req, res) => res.send('pong'));

// Contact Document/Business Card AI Ingestion Model
api.post('/contact/ingest-image', upload.single('image'), async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: 'No image file uploaded.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY environment variable is missing.' });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const base64Data = file.buffer.toString('base64');
    const mimeType = file.mimetype || 'image/png';

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Data
            }
          },
          {
            text: "Analyze the provided image. This image could be a business card, a screenshot of a contact page, a photo of client notes, a signature line, or other contact representation. Extract the person's contact information into the fields specified in the output schema. If any field is not found, return empty string. Do not invent details."
          }
        ]
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT' as any,
          properties: {
            first_name: { type: 'STRING' as any },
            last_name: { type: 'STRING' as any },
            email: { type: 'STRING' as any },
            phone: { type: 'STRING' as any },
            linkedin_url: { type: 'STRING' as any },
            company: { type: 'STRING' as any },
            job_title: { type: 'STRING' as any }
          }
        }
      }
    });

    const jsonText = response.text ? response.text.trim() : '{}';
    const parsedData = JSON.parse(jsonText);

    res.json(parsedData);
  } catch (err: any) {
    console.error('Gemini image ingestion error:', err);
    res.status(500).json({ error: 'Failed to ingest image', detail: err.message });
  }
});

// Process Lead Proxy
api.post(['/process-lead', '/process-lead/'], async (req, res) => {
  try {
    if (!process.env.SUPABASE_URL) {
      throw new Error('SUPABASE_URL is not configured');
    }
    const response = await fetch(`${process.env.SUPABASE_URL}/functions/v1/process-lead`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY}`
      },
      body: JSON.stringify(req.body)
    });

    const result = await response.json();
    res.status(response.status).json(result);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to process lead', detail: err.message });
  }
});

// Gmail Proxy (Placeholder or Basic implementation)
api.post('/gmail/send', async (req, res) => {
  try {
    const { to, subject } = req.body;
    console.log(`[GMAIL PROXY] Attempting to send email to ${to}: ${subject}`);
    res.status(501).json({ error: 'Gmail integration not fully configured. Please link your Google account.' });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to dispatch email', detail: err.message });
  }
});

// Proxy Fetch for Website Scrubbing
api.get('/proxy-fetch', async (req, res) => {
  const url = req.query.url;
  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'URL is required' });
  }

  try {
    let targetUrl = url;
    if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
      targetUrl = `https://${targetUrl}`;
    }

    console.log(`[API] Proxy fetching: ${targetUrl}`);
    const response = await fetch(targetUrl, {
      signal: AbortSignal.timeout(30000), // 30 second timeout
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
        'Accept-Language': 'en-US,en;q=0.9',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'Referer': 'https://www.google.com/',
        'Upgrade-Insecure-Requests': '1',
        'Sec-Ch-Ua': '"Not A(Brand";v="99", "Google Chrome";v="121", "Chromium";v="121"',
        'Sec-Ch-Ua-Mobile': '?0',
        'Sec-Ch-Ua-Platform': '"Windows"',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'cross-site',
        'Sec-Fetch-User': '?1'
      }
    });
    
    if (!response.ok) {
      console.warn(`[API] Upstream returned error ${response.status} for ${targetUrl}`);
      return res.status(response.status).json({ 
        error: `Website returned error ${response.status}`, 
        status: response.status,
        detail: response.statusText 
      });
    }

    const text = await response.text();
    res.send(text);
  } catch (err: any) {
    console.error(`[API] Proxy fetch exception for ${url}:`, err.message);
    res.status(500).json({ 
      error: 'Failed to connect to website', 
      detail: err.message,
      suggestion: 'Ensure the URL is correct and the website allows external connections.'
    });
  }
});

// Mount API Router
app.use('/api', api);

// Catch-all for API
app.all('/api/*all', (req, res) => {
  res.status(404).json({ error: `API route ${req.method} ${req.url} not found` });
});

// Global Express Error Handler for JSON responses
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[Express Global Exception]:', err);
  if (res.headersSent) {
    return next(err);
  }
  const statusCode = err.status || err.statusCode || 500;
  res.status(statusCode).json({
    error: err.name || 'InternalServerError',
    message: err.message || 'An unexpected server error occurred.',
    detail: process.env.NODE_ENV !== 'production' ? err.stack : undefined
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
    app.get('*all', (req, res) => {
      res.sendFile('dist/index.html', { root: '.' });
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
