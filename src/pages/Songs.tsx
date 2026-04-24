import { useState, useEffect, useCallback } from 'react'
import { listSongs, addSongTag, removeSongTag } from '../api'
import type { Song } from '../types'
import { Logo, AlbumPlaceholder, BackBtn } from '../components/Atoms'
import { useNavigate } from 'react-router-dom'

const PAGE_SIZE = 20
const getHue = (id: number) => (id * 137.5) % 360;

function SongRow({ song, onTagAdded, onTagRemoved }: { song: Song, onTagAdded: (id: number, t: string) => void, onTagRemoved: (id: number, t: string) => void }) {
  const [tagInput, setTagInput] = useState('')
  const [isAdding, setIsAdding] = useState(false)

  const handleAdd = async () => {
    const t = tagInput.trim().toLowerCase()
    if (!t) return
    setIsAdding(true)
    try {
      await addSongTag(song.id, t)
      onTagAdded(song.id, t)
      setTagInput('')
    } catch (err) {
      console.error('Failed to add tag', err)
    } finally {
      setIsAdding(false)
    }
  }

  const handleRemove = async (t: string) => {
    try {
      await removeSongTag(song.id, t)
      onTagRemoved(song.id, t)
    } catch (err) {
      console.error('Failed to remove tag', err)
    }
  }

  return (
    <div className="song-row flex flex-col gap-3 p-[13px_18px] bg-[var(--surface)] border border-[var(--border-subtle)] rounded-[14px] transition-all duration-180 hover:border-[var(--border)]">
      <div className="flex items-center gap-[15px]">
        <AlbumPlaceholder hue={getHue(song.id)} size={46} radius={8} />
        <div className="flex-1 min-w-0">
          <div className="font-medium text-[15px] whitespace-nowrap overflow-hidden text-ellipsis">{song.title}</div>
          <div className="text-[13px] text-[var(--text-2)] mt-0.5">{song.artist}</div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {song.sources.map(src => (
            <span
              key={src}
              className="text-[10px] uppercase tracking-wider font-semibold bg-[var(--surface-2)] text-[var(--text-3)] px-2 py-0.5 rounded border border-[var(--border-subtle)]"
            >
              {src}
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 ml-[61px]">
        {song.tags?.map(t => (
          <span key={t} className="flex items-center gap-1 text-[11px] font-medium bg-[var(--surface-2)] text-[var(--text-2)] px-2 py-[3px] rounded border border-[var(--border)]">
            {t}
            <button onClick={() => handleRemove(t)} className="text-[var(--text-3)] hover:text-[var(--accent)] ml-1 cursor-pointer font-bold leading-none">×</button>
          </span>
        ))}
        <form onSubmit={e => { e.preventDefault(); handleAdd(); }} className="flex items-center">
          <input 
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            placeholder="+ Add tag"
            disabled={isAdding}
            className="text-[11px] font-medium bg-transparent border border-dashed border-[var(--border)] text-[var(--text-2)] px-2 py-[3px] rounded outline-none focus:border-[var(--accent)] w-[80px] disabled:opacity-50 transition-colors"
          />
        </form>
      </div>
    </div>
  )
}

export default function Songs() {
  const navigate = useNavigate();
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

  const handleTagAdded = useCallback((id: number, tag: string) => {
    setSongs(prev => prev.map(s => {
      if (s.id === id) {
        const tags = s.tags || [];
        if (!tags.includes(tag)) return { ...s, tags: [...tags, tag] };
      }
      return s;
    }));
  }, []);

  const handleTagRemoved = useCallback((id: number, tag: string) => {
    setSongs(prev => prev.map(s => {
      if (s.id === id) {
        return { ...s, tags: (s.tags || []).filter(t => t !== tag) };
      }
      return s;
    }));
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <div className="sticky top-0 z-50 bg-[var(--bg-glass)] backdrop-blur-[18px] border-b border-[var(--border-subtle)]">
        <div className="max-w-[920px] mx-auto py-[11px] px-6 flex items-center gap-3.5">
          <BackBtn onClick={() => navigate('/')} />
          <Logo small onClick={() => navigate('/')} />
          <div className="flex-1" />
          <button 
            onClick={() => navigate('/admin')}
            className="text-[13px] text-[var(--text-3)] hover:text-[var(--text)] transition-colors"
          >
            Admin
          </button>
        </div>
      </div>

      <div className="max-w-[920px] mx-auto py-[22px] px-6">
        <h1 className="font-brand text-[28px] font-medium mb-6">Library</h1>

        <div className="flex gap-3 mb-8">
          <div className="flex-1 relative">
            <input
              value={title}
              onChange={e => { setTitle(e.target.value); setOffset(0) }}
              placeholder="Filter by title…"
              className="w-full bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-lg py-2 px-3 text-sm font-light text-[var(--text)] outline-none focus:border-[var(--accent-focus)]"
            />
          </div>
          <div className="flex-1 relative">
            <input
              value={artist}
              onChange={e => { setArtist(e.target.value); setOffset(0) }}
              placeholder="Filter by artist…"
              className="w-full bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-lg py-2 px-3 text-sm font-light text-[var(--text)] outline-none focus:border-[var(--accent-focus)]"
            />
          </div>
        </div>

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
        {loading && <p className="text-[var(--text-3)] text-sm mb-4">Loading…</p>}
        {!loading && songs.length === 0 && !error && (
          <p className="text-[var(--text-3)] text-sm italic">No songs found in the library.</p>
        )}

        {songs.length > 0 && (
          <>
            <div className="stagger-list flex flex-col gap-2 mb-8">
              {songs.map((s) => (
                <SongRow 
                  key={s.id} 
                  song={s} 
                  onTagAdded={handleTagAdded} 
                  onTagRemoved={handleTagRemoved} 
                />
              ))}
            </div>

            <div className="flex items-center justify-between text-sm text-[var(--text-3)] border-t border-[var(--border-subtle)] pt-6">
              <span>{total} total songs</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
                  disabled={offset === 0}
                  className="px-4 py-1.5 bg-[var(--surface)] border border-[var(--border)] rounded-lg disabled:opacity-40 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-all cursor-pointer"
                >
                  Prev
                </button>
                <button
                  onClick={() => setOffset(offset + PAGE_SIZE)}
                  disabled={offset + PAGE_SIZE >= total}
                  className="px-4 py-1.5 bg-[var(--surface)] border border-[var(--border)] rounded-lg disabled:opacity-40 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-all cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
