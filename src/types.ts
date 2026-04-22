export interface Song {
  id: number
  title: string
  artist: string
  lyrics: string | null
  sources: string[]
  created_at: string
}

export interface SimilarSong {
  song: Song
  score: number
  scorer: string
}

export interface JobStatus {
  job_id: string
  status: 'queued' | 'in_progress' | 'complete' | 'deferred' | 'not_found'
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
