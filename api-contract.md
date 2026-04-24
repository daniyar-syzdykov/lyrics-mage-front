# Lyrics Mage — API Contract

Base URL: `http://localhost:8000`
All responses are JSON. Dates are ISO 8601 UTC strings.

---

## Types

### Song
```ts
{
  id: number
  title: string
  artist: string
  lyrics: string | null
  sources: string[]        // e.g. ["csv"]
  created_at: string       // ISO 8601
  tags: string[]           // flat string tags, e.g. ["rap", "hype"]

  // Lyric structure (computed from lyrics text)
  language: string | null          // ISO 639-1 code, e.g. "en"
  explicit: boolean | null
  word_count: number | null
  repetition_score: number | null  // 0–1, fraction of repeated lines
  lexical_diversity: number | null // 0–1, unique words / total words
  avg_line_length: number | null   // average words per line
  rhyme_density: number | null     // 0–1, fraction of line-endings that rhyme

  // Emotion / mood (from classifier)
  dominant_emotion: string | null  // e.g. "joy", "sadness", "anger"
  valence: number | null           // 0–1, negative → positive
  arousal: number | null           // 0–1, calm → excited
}
```

### SimilarSong
```ts
{
  song: Song
  score: number            // 0–1 cosine similarity
  scorer: string           // e.g. "semantic"
}
```

### JobStatus
```ts
{
  job_id: string
  status: "queued" | "in_progress" | "complete" | "cancelled" | "deferred" | "not_found"
  triggered_at: string     // ISO 8601
  started_at: string | null
  completed_at: string | null
  songs_processed: number | null
  errors: string[]
}
```

### Scorer
```ts
{
  name: string             // "semantic" | "tfidf" | "hybrid"
  description: string
  model: string
  dimensions: number
}
```

### TagWithCount
```ts
{
  tag: string
  count: number            // number of songs with this tag
}
```

---

## Endpoints

### Search

#### `POST /search`
Find songs similar to a given song or lyrics snippet.
Provide exactly one of `song` or `lyrics`.

**Request body**
```ts
{
  song?: string       // song title to search by
  lyrics?: string     // raw lyrics text to search by
  scorer?: string     // "semantic" | "semantic-rerank" | "tfidf" | "hybrid" (default: "semantic")
  limit?: number      // 1–100 (default: 10)
  tags?: string[]     // filter results to songs with these tags (default: [])
  tag_logic?: string  // "and" | "or" — whether results must match all or any tag (default: "and")
}
```

**Response `200`**
```ts
{
  query: string
  scorer: string
  total: number
  results: SimilarSong[]
}
```

**Errors**
- `400` — neither or both of `song`/`lyrics` provided; invalid `tag_logic`
- `501` — scorer not yet implemented

---

### Songs

#### `GET /songs`
List songs with optional filters.

**Query params**
| param      | type   | required | default | notes                              |
|------------|--------|----------|---------|------------------------------------|
| title      | string | no       | —       | partial match                      |
| artist     | string | no       | —       | partial match                      |
| tags       | string | no       | —       | comma-separated, e.g. `rap,hype`   |
| tag_logic  | string | no       | `and`   | `and` \| `or`                      |
| limit      | number | no       | `20`    | 1–100                              |
| offset     | number | no       | `0`     |                                    |

**Response `200`**
```ts
{
  total: number
  songs: Song[]
}
```

#### `GET /songs/:id`
Get a single song by ID.

**Response `200`** — `Song`
**Errors** — `404` song not found

#### `GET /songs/:id/tags`
Get all tags for a song.

**Response `200`**
```ts
{ tags: string[] }
```
**Errors** — `404` song not found

---

### Admin

#### `POST /admin/ingest`
Enqueue a background ingestion job.

**Request body**
```ts
{
  type: "csv" | "genius"

  // For type "csv" (optional — defaults to configured CSV path)
  params?: {
    path?: string
  }

  // For type "genius" (required fields)
  params?: {
    artist_name: string
    number_of_songs: number
  }

  force_reingest?: boolean   // default: false
}
```

**Response `200`**
```ts
{
  job_id: string
  status: "queued"
  triggered_at: string
}
```

#### `GET /admin/jobs`
List all jobs (queued, in-progress, complete), newest first.

**Response `200`**
```ts
{
  total: number
  jobs: JobStatus[]
}
```

#### `GET /admin/jobs/:job_id`
Get status of a single job. `songs_processed` updates live during ingestion.

**Response `200`** — `JobStatus`
**Errors** — `404` job not found

#### `POST /admin/jobs/:job_id/cancel`
Cancel a job that is queued or in progress.

**Response `200`**
```ts
{
  job_id: string
  status: "cancelled"
}
```
**Errors**
- `404` — job not found
- `400` — job is already complete, cancelled, or cannot be cancelled

#### `GET /admin/scorers`
List available scorers.

**Response `200`**
```ts
{
  default: string
  scorers: Scorer[]
}
```

#### `GET /admin/tags`
List all tags with their song counts, ordered by count descending.

**Response `200`**
```ts
{
  total: number
  tags: TagWithCount[]
}
```

#### `POST /admin/songs/:id/tags`
Add a tag to a song (source set to `manual`). Idempotent — adding an existing tag is a no-op.

**Request body**
```ts
{ tag: string }
```

**Response `200`**
```ts
{
  song_id: number
  tag: string       // normalized to lowercase
}
```
**Errors** — `404` song not found

#### `DELETE /admin/songs/:id/tags/:tag`
Remove a tag from a song. Only `manual` tags can be deleted via this endpoint.

**Response `204`** — no content
**Errors** — `404` tag not found on this song

---

### WebSocket

#### `WS /ws`
Single multiplexed connection for real-time autocomplete and job status updates.

All frames are JSON. The `type` field discriminates every message in both directions.

**Client → Server**

| type | fields | description |
|---|---|---|
| `autocomplete` | `query: string` | Request autocomplete results for the current input |
| `job_watch` | `job_id: string` | Subscribe to updates for a specific job |
| `job_unwatch` | `job_id: string` | Unsubscribe from a specific job |
| `jobs_watch` | — | Subscribe to the all-jobs feed |
| `jobs_unwatch` | — | Unsubscribe from the all-jobs feed |

**Server → Client**

```ts
// Autocomplete — sent immediately in response to each "autocomplete" message
{
  type: "autocomplete"
  query: string
  results: { title: string; artist: string }[]   // up to 10, matched on title or artist
}

// Per-job update — pushed every ~1s while subscribed; stops on terminal state
{
  type: "job_update"
  // all JobStatus fields inlined
  job_id: string
  status: string
  triggered_at: string
  started_at: string | null
  completed_at: string | null
  songs_processed: number | null
  errors: string[]
}

// All-jobs feed — pushed every ~1s while subscribed
{
  type: "jobs_update"
  jobs: JobStatus[]
}

// Error — sent on invalid input; connection stays open
{
  type: "error"
  detail: string
}
```

**Notes**
- Autocomplete matches `title` and `artist` case-insensitively; client is responsible for debouncing
- Watching a job with a terminal status (`complete` / `cancelled`) is valid — one update is sent then the subscription is removed automatically
- A single connection can mix all subscription types simultaneously

---

### Health

#### `GET /health`
Returns the health of all backing services. Returns `503` if any check fails.

**Response `200` / `503`**
```ts
{
  status: "healthy" | "unhealthy"
  version: string
  checks: {
    postgres: { status: "healthy" | "unhealthy"; latency_ms: number; error: string | null }
    qdrant:   { status: "healthy" | "unhealthy"; latency_ms: number; error: string | null }
    redis:    { status: "healthy" | "unhealthy"; latency_ms: number; error: string | null }
  }
}
```
