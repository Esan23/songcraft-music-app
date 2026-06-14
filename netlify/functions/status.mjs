// Netlify serverless equivalent of the Express GET /api/status/:taskId route.
// The taskId arrives as ?taskId=... via the netlify.toml redirect splat.
const SUNO_BASE = 'https://api.sunoapi.org/api/v1';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

export default async (req) => {
  const apiKey = process.env.SUNO_API_KEY;
  if (!apiKey) return json({ code: 500, msg: 'SUNO_API_KEY is not configured on the server' }, 500);

  // The taskId arrives via the netlify.toml splat as a path segment
  // (/.netlify/functions/status/<taskId>); fall back to a query param.
  const url = new URL(req.url);
  let taskId = url.searchParams.get('taskId');
  if (!taskId) {
    const m = url.pathname.match(/\/status\/([^/?]+)/);
    if (m) taskId = decodeURIComponent(m[1]);
  }
  if (!taskId) return json({ code: 400, msg: 'Missing taskId' }, 400);

  try {
    const r = await fetch(
      `${SUNO_BASE}/generate/record-info?taskId=${encodeURIComponent(taskId)}`,
      { headers: { Authorization: `Bearer ${apiKey}` } },
    );
    const data = await r.json();
    return json(data, r.status);
  } catch (err) {
    return json({ code: 502, msg: `Proxy error: ${err.message}` }, 502);
  }
};
