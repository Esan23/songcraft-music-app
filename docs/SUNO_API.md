# Suno API notes

Reference for the two endpoints SongCraft uses. Full docs:
https://docs.sunoapi.org

Base URL: `https://api.sunoapi.org/api/v1`
Auth: `Authorization: Bearer <SUNO_API_KEY>` (injected by the proxy)

## 1. Generate music

`POST /generate`

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `customMode` | boolean | ✓ | We use `false` (auto lyrics + style from the prompt). |
| `instrumental` | boolean | ✓ | `true` = no vocals. |
| `model` | string | ✓ | `V4`, `V4_5`, `V4_5PLUS`, `V4_5ALL`, `V5`, `V5_5`. |
| `callBackUrl` | string | ✓ | Required; we poll instead, so it's a placeholder. |
| `prompt` | string | conditional | Non-custom mode: idea for auto lyrics (≤500 chars). |
| `style`, `title` | string | custom mode only | Not used in our non-custom flow. |

Response:

```json
{ "code": 200, "msg": "success", "data": { "taskId": "..." } }
```

## 2. Get generation details (poll)

`GET /generate/record-info?taskId=<taskId>`

Response (trimmed):

```json
{
  "code": 200,
  "data": {
    "status": "SUCCESS",
    "response": {
      "sunoData": [
        {
          "id": "...",
          "title": "...",
          "tags": "genre, style",
          "audioUrl": "https://.../track.mp3",
          "streamAudioUrl": "https://...",
          "imageUrl": "https://....jpeg",
          "prompt": "[lyrics]",
          "duration": 184.04
        }
      ]
    }
  }
}
```

### Status values

| Status | Meaning |
|--------|---------|
| `PENDING` | Queued / processing |
| `TEXT_SUCCESS` | Lyrics done (stream may already be available) |
| `FIRST_SUCCESS` | First track ready |
| `SUCCESS` | All tracks complete (terminal) |
| `CREATE_TASK_FAILED`, `GENERATE_AUDIO_FAILED`, `CALLBACK_EXCEPTION`, `SENSITIVE_WORD_ERROR` | Failures (terminal) |

## Limits & behavior

- Each generation returns **2 tracks**.
- Stream ready in ~30–40s; full download in ~2–3 min.
- Audio files are retained ~15 days, then deleted.
- Rate limit: 20 requests / 10 seconds.
