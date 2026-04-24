import type {
  SearchResponse,
  ListSongsResponse,
  Song,
  IngestResponse,
  ListJobsResponse,
  JobStatus,
  ListScorersResponse,
  HealthResponse,
  ListTagsResponse,
} from './types'

const BASE = 'http://localhost:8000'

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, options)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return res.json() as Promise<T>
}

export interface SearchParams {
  song?: string
  lyrics?: string
  scorer?: string
  limit?: number
}

export function searchSongs(params: SearchParams): Promise<SearchResponse> {
  return apiFetch<SearchResponse>('/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  })
}

export interface ListSongsParams {
  title?: string
  artist?: string
  limit?: number
  offset?: number
}

export function listSongs(params: ListSongsParams = {}): Promise<ListSongsResponse> {
  const q = new URLSearchParams()
  if (params.title) q.set('title', params.title)
  if (params.artist) q.set('artist', params.artist)
  if (params.limit !== undefined) q.set('limit', String(params.limit))
  if (params.offset !== undefined) q.set('offset', String(params.offset))
  return apiFetch<ListSongsResponse>(`/songs?${q}`)
}

export function getSong(id: number): Promise<Song> {
  return apiFetch<Song>(`/songs/${id}`)
}

export function getSongTags(songId: number): Promise<{ tags: string[] }> {
  return apiFetch<{ tags: string[] }>(`/songs/${songId}/tags`)
}

export interface IngestParams {
  type: 'csv' | 'genius'
  params?: {
    path?: string
    artist_name?: string
    number_of_songs?: number
  }
  force_reingest?: boolean
}

export function triggerIngest(data: IngestParams = { type: 'csv' }): Promise<IngestResponse> {
  return apiFetch<IngestResponse>('/admin/ingest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

export function listJobs(): Promise<ListJobsResponse> {
  return apiFetch<ListJobsResponse>('/admin/jobs')
}

export function getJob(jobId: string): Promise<JobStatus> {
  return apiFetch<JobStatus>(`/admin/jobs/${jobId}`)
}

export function cancelJob(jobId: string): Promise<{ job_id: string, status: string }> {
  return apiFetch<{ job_id: string, status: string }>(`/admin/jobs/${jobId}/cancel`, { method: 'POST' })
}

export function listScorers(): Promise<ListScorersResponse> {
  return apiFetch<ListScorersResponse>('/admin/scorers')
}

export function getHealth(): Promise<HealthResponse> {
  return apiFetch<HealthResponse>('/health')
}

export function listTags(): Promise<ListTagsResponse> {
  return apiFetch<ListTagsResponse>('/admin/tags')
}

export function addSongTag(songId: number, tag: string): Promise<{ song_id: number, tag: string }> {
  return apiFetch<{ song_id: number, tag: string }>(`/admin/songs/${songId}/tags`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tag }),
  })
}

export function removeSongTag(songId: number, tag: string): Promise<void> {
  return apiFetch<void>(`/admin/songs/${songId}/tags/${encodeURIComponent(tag)}`, {
    method: 'DELETE',
  })
}

