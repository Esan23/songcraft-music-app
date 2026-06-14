# Contributing to SongCraft

Thanks for your interest! This is a course project (ISM6427c) but it follows a
lightweight, real-world workflow.

## Getting started

```bash
npm install
cp .env.example .env   # add your Suno API key to .env (never commit it)
npm run dev            # runs the Vite client + Express proxy together
```

## Branching

Create a topic branch off `main`:

```
type/short-description
```

Examples: `feat/dark-mode`, `fix/polling-timeout`, `docs/api-notes`.

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): description
```

Common types: `feat`, `fix`, `docs`, `refactor`, `chore`, `ci`.
Example: `feat(player): add download button to track cards`

## Pull requests

1. Push your branch and open a PR against `main`.
2. CI (`.github/workflows/ci.yml`) must pass — it runs `npm ci` and `npm run build`.
3. Keep PRs focused and describe **what** changed and **why**.

## Secrets

- Never commit `.env` or any API key. Only `.env.example` belongs in git.
- The Suno key lives server-side (the Express proxy) and is never shipped to the
  browser. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
