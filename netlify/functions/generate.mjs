// Netlify serverless equivalent of the Express POST /api/generate route.
// Injects the Suno API key (from a Netlify env var) so it never reaches the browser.
const SUNO_BASE = 'https://api.sunoapi.org/api/v1';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

export default async (req) => {
  if (req.method !== 'POST') return json({ code: 405, msg: 'Method not allowed' }, 405);

  const apiKey = process.env.SUNO_API_KEY;
  if (!apiKey) return json({ code: 500, msg: 'SUNO_API_KEY is not configured on the server' }, 500);

  const callBackUrl = process.env.SUNO_CALLBACK_URL || 'https://example.com/suno-callback';

  try {
    const body = await req.json();
    const r = await fetch(`${SUNO_BASE}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ ...body, callBackUrl }),
    });
    const data = await r.json();
    return json(data, r.status);
  } catch (err) {
    return json({ code: 502, msg: `Proxy error: ${err.message}` }, 502);
  }
};
