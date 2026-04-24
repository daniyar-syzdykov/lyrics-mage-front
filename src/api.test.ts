import { describe, it, expect, vi, beforeEach } from 'vitest'
import { searchSongs, listSongs, triggerIngest, listJobs, getJob, listScorers, getSongTags } from './api'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

function ok(body: unknown) {
  return Promise.resolve({
    ok: true,
    status: 200,
    statusText: 'OK',
    json: () => Promise.resolve(body),
  })
}

function fail(status: number) {
  return Promise.resolve({
    ok: false,
    status,
    statusText: 'Error',
    json: () => Promise.resolve({}),
  })
}

beforeEach(() => mockFetch.mockReset())

describe('searchSongs', () => {
  it('calls POST /search with song in body', async () => {
    mockFetch.mockReturnValue(ok({ query: 'test', scorer: 'semantic', total: 0, results: [] }))
    await searchSongs({ song: 'test' })
    expect(mockFetch).toHaveBeenCalledWith('http://localhost:8000/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ song: 'test' }),
    })
  })

  it('calls POST /search with lyrics, scorer, and limit in body', async () => {
    mockFetch.mockReturnValue(ok({ query: 'words', scorer: 'tfidf', total: 0, results: [] }))
    await searchSongs({ lyrics: 'words', scorer: 'tfidf', limit: 5 })
    expect(mockFetch).toHaveBeenCalledWith('http://localhost:8000/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lyrics: 'words', scorer: 'tfidf', limit: 5 }),
    })
  })

  it('throws on non-2xx response', async () => {
    mockFetch.mockReturnValue(fail(400))
    await expect(searchSongs({ song: 'x' })).rejects.toThrow('400')
  })
})

describe('listSongs', () => {
  it('calls /songs with no params', async () => {
    mockFetch.mockReturnValue(ok({ total: 0, songs: [] }))
    await listSongs()
    expect(mockFetch).toHaveBeenCalledWith('http://localhost:8000/songs?', undefined)
  })

  it('calls /songs with title, limit, and offset', async () => {
    mockFetch.mockReturnValue(ok({ total: 0, songs: [] }))
    await listSongs({ title: 'Bohemian', limit: 20, offset: 40 })
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:8000/songs?title=Bohemian&limit=20&offset=40',
      undefined
    )
  })
})

describe('triggerIngest', () => {
  it('calls POST /admin/ingest', async () => {
    mockFetch.mockReturnValue(ok({ job_id: 'abc', status: 'queued', triggered_at: '' }))
    await triggerIngest()
    expect(mockFetch).toHaveBeenCalledWith('http://localhost:8000/admin/ingest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'csv' }),
    })
  })
})

describe('listJobs', () => {
  it('calls GET /admin/jobs', async () => {
    mockFetch.mockReturnValue(ok({ total: 0, jobs: [] }))
    await listJobs()
    expect(mockFetch).toHaveBeenCalledWith('http://localhost:8000/admin/jobs', undefined)
  })
})

describe('getJob', () => {
  it('calls GET /admin/jobs/:id', async () => {
    mockFetch.mockReturnValue(ok({
      job_id: 'abc-123', status: 'complete', triggered_at: '',
      started_at: null, completed_at: null, songs_processed: null, errors: [],
    }))
    await getJob('abc-123')
    expect(mockFetch).toHaveBeenCalledWith('http://localhost:8000/admin/jobs/abc-123', undefined)
  })
})

describe('getSongTags', () => {
  it('calls GET /songs/:id/tags', async () => {
    mockFetch.mockReturnValue(ok({ tags: ['rap'] }))
    await getSongTags(123)
    expect(mockFetch).toHaveBeenCalledWith('http://localhost:8000/songs/123/tags', undefined)
  })
})

describe('listScorers', () => {
  it('calls GET /admin/scorers', async () => {
    mockFetch.mockReturnValue(ok({ default: 'semantic', scorers: [] }))
    await listScorers()
    expect(mockFetch).toHaveBeenCalledWith('http://localhost:8000/admin/scorers', undefined)
  })
})
