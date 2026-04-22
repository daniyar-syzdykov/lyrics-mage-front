import type {
  SearchResponse,
  ListSongsResponse,
  Song,
  IngestResponse,
  ListJobsResponse,
  JobStatus,
  ListScorersResponse,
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
  const q = new URLSearchParams()
  if (params.song) q.set('song', params.song)
  if (params.lyrics) q.set('lyrics', params.lyrics)
  if (params.scorer) q.set('scorer', params.scorer)
  if (params.limit !== undefined) q.set('limit', String(params.limit))
  return apiFetch<SearchResponse>(`/search?${q}`)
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

export function triggerIngest(): Promise<IngestResponse> {
  return apiFetch<IngestResponse>('/admin/ingest', { method: 'POST' })
}

export function listJobs(): Promise<ListJobsResponse> {
  return apiFetch<ListJobsResponse>('/admin/jobs')
}

export function getJob(jobId: string): Promise<JobStatus> {
  return apiFetch<JobStatus>(`/admin/jobs/${jobId}`)
}

export function listScorers(): Promise<ListScorersResponse> {
  return apiFetch<ListScorersResponse>('/admin/scorers')
}
