# Architecture

SongCraft is a single-page React app plus a thin backend proxy. The proxy exists
for one reason: **the Suno API key must never reach the browser.**

```
┌────────────────────┐      /api/*       ┌─────────────────────┐      Bearer key      ┌───────────────────┐
│  React (Vite)      │ ───────────────►  │  Express proxy      │ ──────────────────►  │  api.sunoapi.org  │
│  localhost:5191    │ ◄───────────────  │  localhost:8787     │ ◄──────────────────  │                   │
└────────────────────┘    same origin    └─────────────────────┘      HTTPS + key      └───────────────────┘
```

## Why the proxy

1. **Secret safety** — the key is read from `.env` on the server and injected into
   the `Authorization: Bearer` header. The browser only ever calls same-origin
   `/api/*` routes.
2. **CORS** — `api.sunoapi.org` does not permit arbitrary browser origins, so a
   direct front-end call would be blocked regardless. The proxy sidesteps this.

In development, Vite's dev server proxies `/api` → `http://localhost:8787`
(see `vite.config.js`). The proxy port uses the `PROXY_PORT` env var (not `PORT`)
so a host-injected `PORT` can't collide with the Vite dev server.

## Request flow

1. User selects genres + optional vibe, then clicks **Generate**.
2. For each genre the client `POST`s to `/api/generate`; the proxy forwards to
   `POST https://api.sunoapi.org/api/v1/generate` and returns a `taskId`.
3. The client polls `/api/status/:taskId` every 5 seconds. The proxy forwards to
   `GET .../api/v1/generate/record-info?taskId=...`.
4. When a track has a `streamAudioUrl` it becomes playable (~30–40s); the full
   downloadable `audioUrl` follows (~2–3 min); the job completes at `SUCCESS`.

Suno also requires a `callBackUrl`. We poll instead, so it's set to a placeholder
(`SUNO_CALLBACK_URL`); a real webhook endpoint (`/api/callback`) is stubbed for
future deployment.

## Persistence

Saved/favorited tracks are stored in the browser's `localStorage`
(`songcraft:favorites`). Note that Suno audio URLs expire ~15 days after creation.

## Project layout

```
songcraft/
├── server/index.js        # Express proxy (holds the key)
├── src/
│   ├── App.jsx            # state, polling, layout
│   ├── api.js            # fetch wrappers for /api/*
│   ├── genres.js         # genre + model catalog
│   └── components/       # GenrePicker, TrackCard
├── vite.config.js         # dev server + /api proxy
└── docs/                  # this file + SUNO_API.md
```
