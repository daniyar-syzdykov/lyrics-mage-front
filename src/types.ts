export interface Song {
  id: number
  title: string
  artist: string
  lyrics: string | null
  sources: string[]
  created_at: string
  tags: string[]
  language: string | null
  explicit: boolean | null
  word_count: number | null
  repetition_score: number | null
  lexical_diversity: number | null
  avg_line_length: number | null
  rhyme_density: number | null
  dominant_emotion: string | null
  valence: number | null
  arousal: number | null
}

export interface SimilarSong {
  song: Song
  score: number
  scorer: string
}

export interface JobStatus {
  job_id: string
  status: 'queued' | 'in_progress' | 'complete' | 'deferred' | 'not_found' | 'cancelled'
  triggered_at: string
  started_at: string | null
  completed_at: string | null
  songs_processed: number | null
  errors: string[]
}

export interface Scorer {
  name: string
  description: string
  model: string
  dimensions: number
}

export interface SearchResponse {
  query: string
  scorer: string
  total: number
  results: SimilarSong[]
}

export interface ListSongsResponse {
  total: number
  songs: Song[]
}

export interface IngestResponse {
  job_id: string
  status: 'queued'
  triggered_at: string
}

export interface ListJobsResponse {
  total: number
  jobs: JobStatus[]
}

export interface ListScorersResponse {
  default: string
  scorers: Scorer[]
}

export interface HealthCheck {
  status: 'healthy' | 'unhealthy'
  latency_ms: number
  error: string | null
}

export interface HealthResponse {
  status: 'healthy' | 'unhealthy'
  version: string
  checks: {
    postgres: HealthCheck
    qdrant: HealthCheck
    redis: HealthCheck
  }
}

export interface TagWithCount {
  tag: string
  count: number
}

export interface ListTagsResponse {
  total: number
  tags: TagWithCount[]
}
