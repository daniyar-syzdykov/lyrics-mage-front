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
  status: "queued" | "in_progress" | "complete" | "deferred" | "not_found"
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

---

## Endpoints

### Search

#### `GET /search`
Find songs similar to a given song or lyrics snippet.
Provide exactly one of `song` or `lyrics`.

**Query params**
| param   | type   | required | default    | notes                        |
|---------|--------|----------|------------|------------------------------|
| song    | string | one of   | —          | song title to search by      |
| lyrics  | string | one of   | —          | raw lyrics text to search by |
| scorer  | string | no       | `semantic` | `semantic`, `tfidf`, `hybrid`|
| limit   | number | no       | `10`       | 1–100                        |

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
- `400` — neither or both of `song`/`lyrics` provided
- `501` — scorer not yet implemented

---

### Songs

#### `GET /songs`
List songs with optional filters.

**Query params**
| param  | type   | required | default | notes               |
|--------|--------|----------|---------|---------------------|
| title  | string | no       | —       | partial match       |
| artist | string | no       | —       | partial match       |
| limit  | number | no       | `20`    | 1–100               |
| offset | number | no       | `0`     |                     |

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

---

### Admin

#### `POST /admin/ingest`
Enqueue a background ingestion job (reads from the configured CSV).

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

#### `GET /admin/scorers`
List available scorers.

**Response `200`**
```ts
{
  default: string
  scorers: Scorer[]
}
```

---

### Health

#### `GET /health`
**Response `200`** — `{ "status": "ok" }`
