// Thin client for the local proxy (server/index.js). The browser never sees the
// Suno API key — these all hit same-origin /api/* routes.

export async function generate(payload) {
  const res = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.code !== 200) {
    throw new Error(data.msg || `Generation request failed (HTTP ${res.status})`);
  }
  return data.data.taskId;
}

export async function getStatus(taskId) {
  const res = await fetch(`/api/status/${encodeURIComponent(taskId)}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.code !== 200) {
    throw new Error(data.msg || `Status check failed (HTTP ${res.status})`);
  }
  return data.data;
}
