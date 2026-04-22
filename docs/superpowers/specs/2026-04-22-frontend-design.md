# Lyrics Mage v2 — Frontend Design

**Date:** 2026-04-22  
**Status:** Approved

---

## Stack

| Concern | Choice |
|---------|--------|
| Bundler / dev server | Vite |
| Framework | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Routing | React Router v6 (hash-based) |
| State | useState / useEffect only |
| API | Custom typed fetch wrapper |

No component library. No external state manager. Local use only — no auth, no deployment config.

---

## File Structure

```
src/
  types.ts          # Song, SimilarSong, JobStatus, Scorer
  api.ts            # typed wrappers for every endpoint
  App.tsx           # top nav + router outlet
  pages/
    Search.tsx
    Songs.tsx
    Admin.tsx
```

---

## Routing

Hash-based routes via React Router v6:

| Route | Component |
|-------|-----------|
| `#/` | `Search` |
| `#/songs` | `Songs` |
| `#/admin` | `Admin` |

---

## Layout

Dark theme. Single top navigation bar with the app name and three links (Search, Songs, Admin). Active link highlighted. Full-width content area below.

---

## Views

### Search (`#/`)

- Text input with toggle: **by song title** vs **by lyrics snippet**
- Scorer selector: `semantic` (default) / `tfidf` / `hybrid`
- Limit input (default: 10, range 1–100)
- On submit: `GET /search?song=...` or `GET /search?lyrics=...&scorer=...&limit=...`
- Results: list of rows — `title · artist` left, similarity score right
- Inline loading and error states

### Songs (`#/songs`)

- Two filter inputs: title (partial match), artist (partial match)
- Debounced fetch on input change
- Results as a simple list: title, artist, sources badge, created date
- Previous / Next pagination (limit 20, offset-based)

### Admin (`#/admin`)

Three sections:

1. **Ingestion** — "Trigger ingest" button → `POST /admin/ingest`. On response, displays the new job and polls `GET /admin/jobs/:job_id` every 2s until status is `complete` or `deferred`.

2. **Jobs history** — full list from `GET /admin/jobs`. Auto-refreshes every 5s. Each row: job ID (truncated), status badge, triggered/started/completed timestamps, songs processed count.

3. **Scorers** — list from `GET /admin/scorers`, fetched once on mount. Displays name, description, model, dimensions.

---

## API Layer (`src/api.ts`)

One async function per endpoint. All throw a typed error on non-2xx responses. Pages catch and display inline error messages. No global error boundary.

Functions:
- `searchSongs(params)` → `GET /search`
- `listSongs(params)` → `GET /songs`
- `getSong(id)` → `GET /songs/:id`
- `triggerIngest()` → `POST /admin/ingest`
- `listJobs()` → `GET /admin/jobs`
- `getJob(jobId)` → `GET /admin/jobs/:job_id`
- `listScorers()` → `GET /admin/scorers`

---

## Data Flow

- No persistence (no localStorage, no cache). Every page mount fetches fresh.
- Polling uses `setInterval` inside `useEffect`, cleaned up on unmount.
- CORS: backend must allow `http://localhost:5173` (Vite default dev port).
