# SongCraft 🎵

An AI playlist studio for **ISM6427c**. Pick one or more genres (classical, pop,
rock, heavy metal, hip-hop, reggaeton, and more), optionally set a vibe, and the
[Suno API](https://docs.sunoapi.org) generates original tracks that collect into
a playlist with inline players.

## How it works

```
React (Vite, :5173)  ──/api/*──►  Express proxy (:8787)  ──►  api.sunoapi.org
```

The React app **only** talks to the local Express proxy. The proxy holds the
Suno API key (from `.env`) and forwards requests, so the key is never shipped to
the browser — and this also sidesteps the CORS restrictions that block calling
Suno directly from a page.

## Setup

```bash
npm install
cp .env.example .env   # then put your Suno API key in .env
npm run dev            # starts the Vite client AND the proxy together
```

Open http://localhost:5173.

## Flow

1. Choose genres and (optionally) a vibe, instrumental toggle, and model.
2. Click **Generate** — one task per genre, each yields 2 tracks.
3. The app polls every 5s; a short stream appears in ~30–40s, full audio in ~2–3 min.

## Deploying to Netlify

Netlify is static hosting, so the Express proxy is replaced by **serverless
functions** in production (`netlify/functions/`), wired up by `netlify.toml`:

```
/api/generate   → netlify/functions/generate.mjs
/api/status/*   → netlify/functions/status.mjs
```

The build publishes `dist/`. **You must set the API key as an environment
variable** in Netlify (it is never bundled into the front end):

```bash
# via the Netlify CLI (or set it in Site settings → Environment variables)
netlify env:set SUNO_API_KEY your_suno_api_key_here
```

Then trigger a deploy. Without `SUNO_API_KEY` set, the functions return a 500
and generation fails.

## Notes

- `.env` is gitignored — never commit your API key.
- Suno requires a `callBackUrl`; we poll instead, so it's set to a placeholder.
- Generated audio URLs expire ~15 days after creation.
- Suno is rate-limited to 20 requests / 10 seconds.
