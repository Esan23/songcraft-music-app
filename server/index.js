import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json({ limit: '1mb' }));

const API_KEY = process.env.SUNO_API_KEY;
const SUNO_BASE = 'https://api.sunoapi.org/api/v1';
const CALLBACK_URL = process.env.SUNO_CALLBACK_URL || 'https://example.com/suno-callback';
// Dedicated var (not PORT) so a host-injected PORT can't steal the proxy's port
// and collide with the Vite dev server. Must match vite.config.js proxy target.
const PORT = process.env.PROXY_PORT || 8787;

if (!API_KEY) {
  console.warn('[songcraft] WARNING: SUNO_API_KEY is not set. Copy .env.example to .env and add your key.');
}

function authHeaders() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${API_KEY}`,
  };
}

// Kick off a music generation task. The client sends a Suno-shaped body; we
// inject the API key + callback URL server-side so neither leaks to the browser.
app.post('/api/generate', async (req, res) => {
  try {
    const body = { ...req.body, callBackUrl: CALLBACK_URL };
    const r = await fetch(`${SUNO_BASE}/generate`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(body),
    });
    const data = await r.json();
    res.status(r.status).json(data);
  } catch (err) {
    console.error('[songcraft] generate error:', err);
    res.status(502).json({ code: 502, msg: `Proxy error: ${err.message}` });
  }
});

// Poll for the status / results of a generation task.
app.get('/api/status/:taskId', async (req, res) => {
  try {
    const url = `${SUNO_BASE}/generate/record-info?taskId=${encodeURIComponent(req.params.taskId)}`;
    const r = await fetch(url, { headers: authHeaders() });
    const data = await r.json();
    res.status(r.status).json(data);
  } catch (err) {
    console.error('[songcraft] status error:', err);
    res.status(502).json({ code: 502, msg: `Proxy error: ${err.message}` });
  }
});

// Optional: Suno can POST completion webhooks here. We poll instead, so this
// just acknowledges and logs (useful when deployed behind a public URL).
app.post('/api/callback', (req, res) => {
  console.log('[songcraft] callback:', JSON.stringify(req.body).slice(0, 300));
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`[songcraft] proxy listening on http://localhost:${PORT}`);
});
