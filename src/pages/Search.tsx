import { useState } from 'react'
import { searchSongs } from '../api'
import type { SimilarSong } from '../types'

type Mode = 'song' | 'lyrics'
type Scorer = 'semantic' | 'tfidf' | 'hybrid'

export default function Search() {
  const [mode, setMode] = useState<Mode>('song')
  const [query, setQuery] = useState('')
  const [scorer, setScorer] = useState<Scorer>('semantic')
  const [limit, setLimit] = useState(10)
  const [results, setResults] = useState<SimilarSong[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setError(null)
    try {
      const params = mode === 'song'
        ? { song: query, scorer, limit }
        : { lyrics: query, scorer, limit }
      const data = await searchSongs(params)
      setResults(data.results)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed')
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 className="text-xl font-semibold mb-6">Search</h1>
      <form onSubmit={handleSubmit} className="space-y-4 mb-8">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode('song')}
            className={`px-3 py-1 rounded text-sm ${
              mode === 'song'
                ? 'bg-violet-700 text-white'
                : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            By song title
          </button>
          <button
            type="button"
            onClick={() => setMode('lyrics')}
            className={`px-3 py-1 rounded text-sm ${
              mode === 'lyrics'
                ? 'bg-violet-700 text-white'
                : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            By lyrics
          </button>
        </div>

        {mode === 'lyrics' ? (
          <textarea
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Paste lyrics here…"
            rows={4}
            className="w-full bg-zinc-900 border border-zinc-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-violet-500 resize-none"
          />
        ) : (
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Song title…"
            className="w-full bg-zinc-900 border border-zinc-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-violet-500"
          />
        )}

        <div className="flex gap-4 items-center">
          <select
            value={scorer}
            onChange={e => setScorer(e.target.value as Scorer)}
            className="bg-zinc-900 border border-zinc-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-violet-500"
          >
            <option value="semantic">Semantic</option>
            <option value="tfidf">TF-IDF</option>
            <option value="hybrid">Hybrid</option>
          </select>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={limit}
              min={1}
              max={100}
              onChange={e => setLimit(Number(e.target.value))}
              className="w-20 bg-zinc-900 border border-zinc-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-violet-500"
            />
            <span className="text-zinc-500 text-sm">results</span>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="ml-auto px-4 py-2 bg-violet-700 hover:bg-violet-600 disabled:opacity-50 rounded text-sm font-medium transition-colors"
          >
            {loading ? 'Searching…' : 'Search'}
          </button>
        </div>
      </form>

      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

      {results.length > 0 && (
        <ul className="space-y-2">
          {results.map(r => (
            <li
              key={r.song.id}
              className="flex items-center justify-between bg-zinc-900 rounded px-4 py-3"
            >
              <div>
                <span className="font-medium">{r.song.title}</span>
                <span className="text-zinc-500 text-sm ml-2">· {r.song.artist}</span>
              </div>
              <span className="text-violet-400 text-sm font-mono">{r.score.toFixed(2)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
