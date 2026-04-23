import { useState, useEffect, useCallback } from 'react'
import { listSongs } from '../api'
import type { Song } from '../types'

const PAGE_SIZE = 20

export default function Songs() {
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [offset, setOffset] = useState(0)
  const [songs, setSongs] = useState<Song[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async (t: string, a: string, o: number) => {
    setLoading(true)
    setError(null)
    try {
      const data = await listSongs({
        title: t || undefined,
        artist: a || undefined,
        limit: PAGE_SIZE,
        offset: o,
      })
      setSongs(data.songs)
      setTotal(data.total)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load songs')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => load(title, artist, offset), 300)
    return () => clearTimeout(timer)
  }, [title, artist, offset, load])

  return (
    <div>
      <h1 className="text-xl font-semibold mb-6">Songs</h1>

      <div className="flex gap-3 mb-6">
        <input
          value={title}
          onChange={e => { setTitle(e.target.value); setOffset(0) }}
          placeholder="Filter by title…"
          className="flex-1 bg-zinc-900 border border-zinc-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-violet-500"
        />
        <input
          value={artist}
          onChange={e => { setArtist(e.target.value); setOffset(0) }}
          placeholder="Filter by artist…"
          className="flex-1 bg-zinc-900 border border-zinc-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-violet-500"
        />
      </div>

      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
      {loading && <p className="text-zinc-500 text-sm mb-4">Loading…</p>}
      {!loading && songs.length === 0 && !error && (
        <p className="text-zinc-600 text-sm">No songs found.</p>
      )}

      {songs.length > 0 && (
        <>
          <ul className="space-y-2 mb-6">
            {songs.map(s => (
              <li
                key={s.id}
                className="flex items-center justify-between bg-zinc-900 rounded px-4 py-3"
              >
                <div>
                  <span className="font-medium">{s.title}</span>
                  <span className="text-zinc-500 text-sm ml-2">· {s.artist}</span>
                </div>
                <div className="flex items-center gap-2">
                  {s.sources.map(src => (
                    <span
                      key={src}
                      className="text-xs bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded"
                    >
                      {src}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between text-sm text-zinc-500">
            <span>{total} total</span>
            <div className="flex gap-2">
              <button
                onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
                disabled={offset === 0}
                className="px-3 py-1 bg-zinc-800 rounded disabled:opacity-40 hover:bg-zinc-700 transition-colors"
              >
                Prev
              </button>
              <button
                onClick={() => setOffset(offset + PAGE_SIZE)}
                disabled={offset + PAGE_SIZE >= total}
                className="px-3 py-1 bg-zinc-800 rounded disabled:opacity-40 hover:bg-zinc-700 transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
