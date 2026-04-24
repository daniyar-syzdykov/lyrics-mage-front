import { useState, useEffect, useRef } from 'react'
import { searchSongs } from '../api'
import type { SimilarSong } from '../types'
import { Logo, MatchRing, AlbumPlaceholder, MoodPill, BackBtn } from '../components/Atoms'
import { useNavigate } from 'react-router-dom'

// --- CONSTANTS ---

const MOODS = [
  { id: 'melancholic', label: 'Melancholic', hue: 250 },
  { id: 'hopeful',     label: 'Hopeful',     hue: 145 },
  { id: 'nostalgic',   label: 'Nostalgic',   hue: 55  },
  { id: 'dreamy',      label: 'Dreamy',      hue: 310 },
  { id: 'energetic',   label: 'Energetic',   hue: 30  },
  { id: 'romantic',    label: 'Romantic',    hue: 350 },
  { id: 'anxious',     label: 'Anxious',     hue: 85  },
  { id: 'peaceful',    label: 'Peaceful',    hue: 195 },
  { id: 'bittersweet', label: 'Bittersweet', hue: 295 },
  { id: 'raw',         label: 'Raw',         hue: 18  },
];

const PLACEHOLDERS = [
  "songs about missing someone at 3am…",
  "that feeling of driving away and not looking back…",
  "something hopeful but still a little sad…",
  "lyrics about the ocean and goodbye…",
  "a song that sounds like watching rain on a window…",
  "about starting over in a new city…",
];

const QUICK_PICKS = [
  "Glass Hours — Maren Ellis", "River — Joni Mitchell",
  "The Night Will Always Win — Manchester Orchestra",
  "Motion Picture Soundtrack — Radiohead",
  "Lua — Bright Eyes", "First Day of My Life — Bright Eyes",
];

// --- HELPERS ---

const getHue = (id: number | string) => {
  if (typeof id === 'string') {
     let hash = 0;
     for (let i = 0; i < id.length; i++) {
        hash = id.charCodeAt(i) + ((hash << 5) - hash);
     }
     return Math.abs(hash % 360);
  }
  return (id * 137.5) % 360;
}

function Highlight({ text, query }: { text: string, query: string }) {
  if (!query) return <>{text}</>;
  const parts = text.split(new RegExp(`(${query})`, 'gi'));
  return (
    <>
      {parts.map((part, i) => 
        part.toLowerCase() === query.toLowerCase() 
          ? <strong key={i} className="font-semibold text-[var(--accent)]">{part}</strong> 
          : part
      )}
    </>
  );
}

// --- COMPONENTS ---

import { useWebSocket } from '../context/WebSocketContext'

function SongAutocomplete({ seedSong, setSeedSong, onSearch }: { seedSong: string, setSeedSong: (s: string) => void, onSearch: () => void }) {
  const [inputFocused, setInputFocused] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { send, autocompleteResults } = useWebSocket();

  useEffect(() => {
    if (seedSong.trim().length > 0) {
      send({ type: 'autocomplete', query: seedSong });
    }
  }, [seedSong, send]);

  const showDropdown = inputFocused && autocompleteResults.length > 0;

  const pick = (s: { title: string, artist: string }) => {
    setSeedSong(`${s.title} — ${s.artist}`);
    setActiveIdx(-1);
    setInputFocused(false);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (!showDropdown) { if (e.key === 'Enter') onSearch(); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIdx(i => Math.min(i + 1, autocompleteResults.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIdx(i => Math.max(i - 1, -1)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (activeIdx >= 0) pick(autocompleteResults[activeIdx]); else onSearch(); }
    else if (e.key === 'Escape') { setInputFocused(false); setActiveIdx(-1); }
  };

  return (
    <div className="bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-[14px] p-5 shadow-[0_2px_10px_oklch(0%_0_0_/_0.06)]">
      <div className="relative">
        <div className={`flex items-center bg-[var(--bg)] border-[1.5px] transition-all ${inputFocused ? 'border-[var(--accent-focus)]' : 'border-[var(--border)]'} ${showDropdown ? 'rounded-[10px_10px_0_0]' : 'rounded-lg'}`}>
          <svg className="ml-3.5 shrink-0" width="15" height="15" viewBox="0 0 18 18" fill="none">
            <circle cx="8" cy="8" r="5.5" stroke={inputFocused ? "var(--accent)" : "var(--text-3)"} strokeWidth="1.5"/>
            <path d="M12.5 12.5L15.5 15.5" stroke={inputFocused ? "var(--accent)" : "var(--text-3)"} strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <input 
            ref={inputRef}
            value={seedSong}
            onChange={e => { setSeedSong(e.target.value); setActiveIdx(-1); }}
            onFocus={() => setInputFocused(true)}
            onBlur={() => setTimeout(() => setInputFocused(false), 150)}
            onKeyDown={handleKey}
            className="flex-1 border-none outline-none py-[13px] px-3 text-[15px] font-light text-[var(--text)] bg-transparent"
            placeholder="Type a song title or artist…"
          />
          {seedSong && (
            <button onClick={() => { setSeedSong(''); inputRef.current?.focus(); }} className="bg-none border-none cursor-pointer text-[var(--text-3)] px-3 text-lg leading-none">×</button>
          )}
        </div>

        {showDropdown && (
          <div ref={dropdownRef} className="absolute top-full left-0 right-0 bg-[var(--surface)] border-[1.5px] border-[var(--accent-focus)] border-t-0 rounded-[0_0_10px_10px] z-[100] overflow-y-auto overflow-x-hidden max-h-[320px] shadow-[0_8px_24px_oklch(0%_0_0_/_0.1)]">
            {autocompleteResults.map((s, i) => (
              <div 
                key={`${s.title}-${s.artist}`} 
                onMouseDown={() => pick(s)}
                className={`flex items-center gap-3 p-[11px_14px] cursor-pointer transition-colors border-t border-[var(--border-subtle)] first:border-t-0 ${i === activeIdx ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--accent-soft)]'}`}
              >
                <AlbumPlaceholder hue={getHue(`${s.title}-${s.artist}`)} size={34} radius={6} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-[var(--text)] truncate">
                    <Highlight text={s.title} query={seedSong} />
                  </div>
                  <div className="text-xs text-[var(--text-3)] mt-0.5 truncate">
                    <Highlight text={s.artist} query={seedSong} />
                  </div>
                </div>
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none" className={`shrink-0 transition-opacity ${i === activeIdx ? 'opacity-70' : 'opacity-25'}`}>
                  <path d="M3 7h8M7 3l4 4-4 4" stroke="var(--accent)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            ))}
          </div>
        )}
      </div>

      {!seedSong && (
        <>
          <p className="text-[12px] text-[var(--text-3)] mb-2 mt-3.5">Quick picks:</p>
          <div className="flex flex-wrap gap-1.5 mb-1">
            {QUICK_PICKS.map(s => (
              <button key={s} onClick={() => setSeedSong(s)} className="chip-btn py-1.5 px-3 border border-[var(--border)] rounded-full bg-transparent text-[var(--text-2)] text-xs cursor-pointer hover:border-[var(--accent)]">
                {s}
              </button>
            ))}
          </div>
        </>
      )}

      {seedSong && (
        <button 
          onClick={onSearch}
          className="search-btn-primary w-full p-[13px] bg-[var(--accent)] text-white border-none rounded-lg text-[15px] font-medium cursor-pointer mt-3.5 hover:bg-[var(--accent-hover)] transition-colors"
        >
          Find similar songs →
        </button>
      )}
    </div>
  );
}

export default function Search() {
  const navigate = useNavigate();
  const [screen, setScreen] = useState<'home' | 'results' | 'detail' | 'empty'>('home');
  const [mode, setMode] = useState<'describe' | 'mood' | 'lyric' | 'song'>('describe');
  const [query, setQuery] = useState('');
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);
  const [seedSong, setSeedSong] = useState('');
  const [view, setView] = useState<'list' | 'grid'>('list');
  const [filterOpen, setFilterOpen] = useState(false);
  const [scorer, setScorer] = useState<'semantic' | 'tfidf' | 'hybrid'>('semantic');
  const [limit, setLimit] = useState(15);
  
  const [results, setResults] = useState<SimilarSong[]>([]);
  const [selectedSong, setSelectedSong] = useState<SimilarSong | null>(null);
  const [tab, setTab] = useState<'lyrics' | 'about'>('lyrics');
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const [phIdx, setPhIdx] = useState(0);
  const [phVisible, setPhVisible] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (mode !== 'describe') return;
    const t = setInterval(() => {
      setPhVisible(false);
      setTimeout(() => {
        setPhIdx(i => (i + 1) % PLACEHOLDERS.length);
        setPhVisible(true);
      }, 300);
    }, 3500);
    return () => clearInterval(t);
  }, [mode]);

  const toggleMood = (id: string) => setSelectedMoods(m => m.includes(id) ? m.filter(x => x !== id) : [...m, id]);

  const doSearch = async () => {
    let q = query;
    if (mode === 'mood') q = selectedMoods.map(id => MOODS.find(m => m.id === id)?.label).join(', ');
    if (mode === 'lyric') q = query;
    if (mode === 'song') q = seedSong;

    if (!q.trim() && selectedMoods.length === 0) return;

    setLoading(true);
    try {
      const params = mode === 'lyric'
        ? { lyrics: q, scorer, limit }
        : { song: q, scorer, limit };
      
      const data = await searchSongs(params);
      setResults(data.results);
      setScreen(data.results.length > 0 ? 'results' : 'empty');
    } catch (err) {
      console.error(err);
      setScreen('empty');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      {screen === 'home' && (
        <div className="min-h-screen flex flex-col items-center justify-center px-6 py-10 bg-[var(--bg)] relative overflow-hidden">
          <div className="fixed top-[30%] left-1/2 -translate-x-1/2 w-[600px] h-[400px] pointer-events-none z-0" 
               style={{ background: 'radial-gradient(ellipse, var(--accent-glow-subtle) 0%, transparent 70%)' }} />
          
          <div className="absolute top-[18px] right-[76px] flex items-center gap-5">
            <button 
              onClick={() => navigate('/songs')}
              className="text-[13px] text-[var(--text-3)] hover:text-[var(--text)] transition-colors cursor-pointer font-medium"
            >
              Library
            </button>
            <button 
              onClick={() => navigate('/admin')}
              className="text-[13px] text-[var(--text-3)] hover:text-[var(--text)] transition-colors cursor-pointer font-medium"
            >
              Admin
            </button>
          </div>

          <div className="relative z-10 w-full max-w-[620px] flex flex-col items-center">
            <div className="fade-up text-center mb-[52px]">
              <Logo onClick={() => setScreen('home')} />
              <p className="mt-3.5 text-[var(--text-3)] text-[15px] font-light tracking-wide italic font-brand">
                Find any song — by feeling, memory, or meaning.
              </p>
            </div>

            <div className="fade-up w-full" style={{ animationDelay: '80ms' }}>
              <div className="flex gap-1 mb-3.5 bg-[var(--surface-2)] rounded-[11px] p-1">
                {[
                  { id: 'describe', label: 'Describe it' },
                  { id: 'mood',     label: 'By mood'    },
                  { id: 'lyric',    label: 'Paste lyrics'},
                  { id: 'song',     label: 'Similar to…' },
                ].map(t => (
                  <button 
                    key={t.id} 
                    onClick={() => { setMode(t.id as any); setQuery(''); setSelectedMoods([]); setSeedSong(''); }}
                    className={`flex-1 py-2 px-1.5 rounded-lg text-[13px] transition-all cursor-pointer ${
                      mode === t.id 
                        ? 'bg-[var(--surface)] text-[var(--text)] font-medium shadow-[0_1px_4px_oklch(0%_0_0_/_0.08)]' 
                        : 'bg-transparent text-[var(--text-3)] font-normal'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {mode === 'describe' && (
                <div className="relative">
                  <div className={`absolute -inset-[3px] rounded-[17px] transition-opacity duration-500 pointer-events-none blur-md z-0 ${focused ? 'opacity-100 animate-[glow-pulse_2.5s_ease-in-out_infinite]' : 'opacity-0'}`}
                       style={{ background: 'radial-gradient(ellipse at 50% 100%, oklch(48% 0.24 295 / 0.22), transparent 70%)' }} />
                  <div className={`relative z-10 flex items-center bg-[var(--surface)] border-[1.5px] rounded-[14px] overflow-hidden transition-all duration-350 ${focused ? 'border-[var(--accent-focus)] shadow-[0_4px_28px_oklch(48%_0.24_295_/_0.14)]' : 'border-[var(--border)] shadow-[0_2px_10px_oklch(0%_0_0_/_0.06)]'}`}>
                    <svg className="ml-4.5 shrink-0 transition-all duration-300" width="18" height="18" viewBox="0 0 18 18" fill="none">
                      <circle cx="8" cy="8" r="5.5" stroke={focused ? "var(--accent)" : "var(--text-3)"} strokeWidth="1.5"/>
                      <path d="M12.5 12.5L15.5 15.5" stroke={focused ? "var(--accent)" : "var(--text-3)"} strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                    <div className="flex-1 relative overflow-hidden">
                      <input 
                        ref={inputRef}
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        onFocus={() => setFocused(true)}
                        onBlur={() => setFocused(false)}
                        onKeyDown={e => e.key === 'Enter' && doSearch()}
                        className="w-full border-none outline-none py-[18px] px-3 text-base font-light text-[var(--text)] bg-transparent tracking-wide"
                        placeholder=""
                      />
                      {!query && (
                        <span className={`absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-3)] text-base font-light tracking-wide pointer-events-none transition-all duration-300 whitespace-nowrap overflow-hidden max-w-full text-ellipsis ${phVisible ? 'opacity-100 translate-y-[-50%]' : 'opacity-0 translate-y-[-70%]'}`}>
                          {PLACEHOLDERS[phIdx]}
                        </span>
                      )}
                    </div>
                    {query && (
                      <button onClick={() => setQuery('')} className="bg-none border-none cursor-pointer text-[var(--text-3)] px-2 text-lg leading-none shrink-0">×</button>
                    )}
                    <button 
                      onClick={doSearch}
                      disabled={loading}
                      className="search-btn-primary my-2 mr-2 ml-1 py-2.5 px-[22px] bg-[var(--accent)] text-white border-none rounded-lg text-sm font-medium cursor-pointer whitespace-nowrap shrink-0 hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-50"
                    >
                      {loading ? 'Searching...' : 'Search'}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'mood' && (
                <div className="bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-[14px] p-5 shadow-[0_2px_10px_oklch(0%_0_0_/_0.06)]">
                  <p className="text-[13px] text-[var(--text-3)] mb-3.5">Select one or more moods</p>
                  <div className="flex flex-wrap gap-2 mb-4.5">
                    {MOODS.map(m => (
                      <MoodPill 
                        key={m.id} 
                        label={m.label} 
                        hue={m.hue} 
                        selected={selectedMoods.includes(m.id)} 
                        onClick={() => toggleMood(m.id)} 
                      />
                    ))}
                  </div>
                  {selectedMoods.length > 0 && (
                    <button 
                      onClick={doSearch}
                      disabled={loading}
                      className="search-btn-primary w-full p-[13px] bg-[var(--accent)] text-white border-none rounded-lg text-[15px] font-medium cursor-pointer hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-50"
                    >
                      {loading ? 'Searching...' : `Find ${selectedMoods.length} mood${selectedMoods.length > 1 ? 's' : ''} →`}
                    </button>
                  )}
                </div>
              )}

              {mode === 'lyric' && (
                <div className="bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-[14px] p-1 shadow-[0_2px_10px_oklch(0%_0_0_/_0.06)] transition-all duration-300">
                  <textarea 
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && e.metaKey && doSearch()}
                    placeholder={"Paste a lyric snippet you remember — even a fragment or paraphrase works\n\n\"something about stars and feeling small…\""}
                    className="w-full min-h-[148px] py-[18px] px-5 border-none rounded-xl text-[15px] font-light text-[var(--text)] bg-transparent resize-none outline-none leading-[1.65]"
                  />
                  <div className="px-3 pb-3 flex justify-between items-center">
                    <span className="text-[12px] text-[var(--text-3)]">⌘ + Enter to search</span>
                    <button 
                      onClick={doSearch}
                      disabled={!query.trim() || loading}
                      className={`py-[9px] px-5 border-none rounded-lg text-sm font-medium transition-all ${
                        query.trim() && !loading ? 'bg-[var(--accent)] text-white cursor-pointer hover:bg-[var(--accent-hover)]' : 'bg-[var(--surface-2)] text-[var(--text-3)] cursor-default'
                      }`}
                    >
                      {loading ? 'Searching...' : 'Find this song'}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'song' && (
                <SongAutocomplete seedSong={seedSong} setSeedSong={setSeedSong} onSearch={doSearch} />
              )}
            </div>

            {mode === 'describe' && !query && (
              <div className="fade-up mt-[30px] text-center" style={{ animationDelay: '160ms' }}>
                <p className="text-[11px] text-[var(--text-3)] mb-2.5 uppercase tracking-[0.08em]">Try</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {["songs about leaving home", "feeling seen but alone", "road trip at golden hour", "letting go of an old self"].map(ex => (
                    <button 
                      key={ex} 
                      onClick={() => { setQuery(ex); setTimeout(() => inputRef.current?.focus(), 0); }}
                      className="chip-btn py-[7px] px-3.5 border border-[var(--border)] rounded-full bg-[var(--surface)] text-[var(--text-2)] text-[13px] cursor-pointer"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {screen === 'results' && (
        <div className="min-h-screen bg-[var(--bg)]">
          <div className="sticky top-0 z-50 bg-[var(--bg-glass)] backdrop-blur-[18px] border-b border-[var(--border-subtle)]">
            <div className="max-w-[920px] mx-auto py-[11px] px-6 flex items-center gap-3.5">
              <BackBtn onClick={() => setScreen('home')} />
              <Logo small onClick={() => setScreen('home')} />
              <div className="flex-1 relative">
                <svg className="absolute left-[11px] top-1/2 -translate-y-1/2 pointer-events-none" width="14" height="14" viewBox="0 0 18 18" fill="none">
                  <circle cx="8" cy="8" r="5.5" stroke="var(--text-3)" strokeWidth="1.5"/>
                  <path d="M12.5 12.5L15.5 15.5" stroke="var(--text-3)" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                <input 
                  value={query} 
                  onChange={e => setQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && doSearch()}
                  className="w-full py-[9px] pr-3.5 pl-[34px] border-[1.5px] border-[var(--border)] rounded-lg text-sm font-light text-[var(--text)] bg-[var(--surface)] outline-none focus:border-[var(--accent-focus)]"
                />
              </div>
              <button 
                onClick={() => navigate('/admin')}
                className="text-[13px] text-[var(--text-3)] hover:text-[var(--text)] transition-colors ml-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                Admin
              </button>
            </div>
          </div>

          <div className="max-w-[920px] mx-auto py-[22px] px-6">
            <div className="flex items-center gap-2 mb-4.5 flex-wrap">
               <div className="flex gap-1.5 flex-1 flex-wrap">
                  {['Indie', 'Folk', 'Pop', 'Rock', 'Electronic', 'Alt-Country'].map(g => (
                     <button key={g} className="chip-btn py-1.5 px-3.5 border border-[var(--border)] rounded-full bg-[var(--surface)] text-[var(--text-2)] text-[13px] cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)]">
                        {g}
                     </button>
                  ))}
               </div>
               <div className="flex gap-2 shrink-0">
                  <button onClick={() => setFilterOpen(true)} className="flex items-center gap-1.5 py-[7px] px-3.5 border-[1.5px] border-[var(--border)] rounded-lg bg-[var(--surface)] text-[var(--text-2)] text-[13px] cursor-pointer">
                    <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M1 3h12M3 7h8M5 11h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                    More filters
                  </button>
                  <div className="flex border border-[var(--border)] rounded-lg overflow-hidden">
                    <button onClick={() => setView('list')} className={`p-[7px_10px] border-none cursor-pointer flex items-center ${view === 'list' ? 'bg-[var(--surface-2)] text-[var(--text)]' : 'bg-[var(--surface)] text-[var(--text-3)]'}`}>
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 3h12M1 7h12M1 11h12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
                    </button>
                    <button onClick={() => setView('grid')} className={`p-[7px_10px] border-none cursor-pointer flex items-center ${view === 'grid' ? 'bg-[var(--surface-2)] text-[var(--text)]' : 'bg-[var(--surface)] text-[var(--text-3)]'}`}>
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1" y="1" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/><rect x="8" y="1" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/><rect x="1" y="8" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/><rect x="8" y="8" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/></svg>
                    </button>
                  </div>
               </div>
            </div>

            <p className="text-[13px] text-[var(--text-3)] mb-4">
              <span className="font-medium text-[var(--text-2)]">{results.length} songs</span> matched &ldquo;{query}&rdquo;
            </p>

            {view === 'list' ? (
              <div className="stagger-list flex flex-col gap-2">
                {results.map((r, i) => (
                  <div 
                    key={r.song.id} 
                    onClick={() => { setSelectedSong(r); setScreen('detail'); }}
                    className="song-row flex items-center gap-[15px] p-[13px_18px] bg-[var(--surface)] border border-[var(--border-subtle)] rounded-[14px] cursor-pointer transition-all duration-180"
                  >
                    <span className="text-[12px] text-[var(--text-3)] tabular-nums min-w-[16px] text-right font-medium">{i + 1}</span>
                    <AlbumPlaceholder hue={getHue(r.song.id)} size={46} radius={8} />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-[15px] whitespace-nowrap overflow-hidden text-ellipsis">{r.song.title}</div>
                      <div className="text-[13px] text-[var(--text-2)] mt-0.5">{r.song.artist}</div>
                      <div className="text-[12px] text-[var(--text-3)] mt-1 font-light italic truncate">
                        &ldquo;{r.song.lyrics?.split('\n')[0].slice(0, 80)}...&rdquo;
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <MatchRing score={r.score * 100} size={34} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="stagger-list grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-3">
                {results.map((r) => (
                  <div 
                    key={r.song.id} 
                    onClick={() => { setSelectedSong(r); setScreen('detail'); }}
                    className="song-card p-4.5 bg-[var(--surface)] border border-[var(--border-subtle)] rounded-2xl cursor-pointer transition-all duration-180"
                  >
                    <div className="flex justify-between items-start mb-3.5">
                      <AlbumPlaceholder hue={getHue(r.song.id)} size={54} radius={10} />
                      <MatchRing score={r.score * 100} size={36} />
                    </div>
                    <div className="font-medium text-[15px] mb-0.5">{r.song.title}</div>
                    <div className="text-[13px] text-[var(--text-2)] mb-2.5">{r.song.artist}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Filter Panel */}
          {filterOpen && (
            <>
              <div onClick={() => setFilterOpen(false)} className="fixed inset-0 bg-[oklch(0%_0_0_/_0.28)] backdrop-blur-[4px] z-[80] fade-in" />
              <div className="slide-right fixed right-0 top-0 bottom-0 w-[310px] bg-[var(--surface)] border-l border-[var(--border)] p-6 overflow-y-auto z-[90] shadow-[-12px_0_48px_oklch(0%_0_0_/_0.1)]">
                <div className="flex justify-between items-center mb-7">
                  <span className="font-semibold text-base">Filters</span>
                  <button onClick={() => setFilterOpen(false)} className="bg-none border-none cursor-pointer text-[var(--text-3)] text-[22px] leading-none w-8 h-8 flex items-center justify-center rounded-md">×</button>
                </div>

                <div className="mb-6.5">
                  <p className="text-[11px] font-semibold text-[var(--text-3)] uppercase tracking-[0.09em] mb-2.5">Scorer</p>
                  <div className="flex flex-wrap gap-1.5">
                    {['semantic', 'tfidf', 'hybrid'].map(s => (
                      <button key={s} onClick={() => setScorer(s as any)} className={`chip-btn py-1.5 px-3 border rounded-full text-[13px] cursor-pointer transition-all ${scorer === s ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium' : 'bg-transparent border-[var(--border)] text-[var(--text-2)]'}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-6.5">
                  <p className="text-[11px] font-semibold text-[var(--text-3)] uppercase tracking-[0.09em] mb-3">Results Limit</p>
                  <input type="range" min="1" max="50" value={limit} onChange={e => setLimit(Number(e.target.value))} className="w-full accent-[var(--accent)] h-1" />
                  <div className="flex justify-between text-[12px] text-[var(--text-3)] mt-1.5"><span>1</span><span>{limit}</span><span>50</span></div>
                </div>

                <button onClick={() => setFilterOpen(false)} className="search-btn-primary w-full p-[13px] bg-[var(--accent)] text-white border-none rounded-lg text-[15px] font-medium cursor-pointer">
                  Apply filters
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {screen === 'detail' && selectedSong && (
        <div className="min-h-screen bg-[var(--bg)]">
          <div className="sticky top-0 z-50 bg-[var(--bg-glass)] backdrop-blur-[18px] border-b border-[var(--border-subtle)]">
            <div className="max-w-[740px] mx-auto py-[11px] px-6 flex items-center gap-3">
              <BackBtn onClick={() => setScreen('results')} label="Results" />
              <Logo small onClick={() => setScreen('home')} />
            </div>
          </div>

          <div className="max-w-[740px] mx-auto py-8 px-6 pb-16">
            <div className="fade-up flex gap-6 mb-7 items-start flex-wrap">
              <AlbumPlaceholder hue={getHue(selectedSong.song.id)} size={108} radius={16} />
              <div className="flex-1 min-w-[220px]">
                <h1 className="font-brand text-[36px] font-medium leading-[1.08] mb-1.5 tracking-tight">{selectedSong.song.title}</h1>
                <p className="text-[17px] text-[var(--text-2)] mb-1">{selectedSong.song.artist}</p>
                <div className="flex flex-wrap gap-2.5 items-center mt-4">
                  <div className="flex items-center gap-2.5 p-[8px_14px] bg-[var(--accent-soft)] rounded-lg">
                    <MatchRing score={selectedSong.score * 100} size={36} />
                    <div>
                      <div className="text-[13px] text-[var(--accent)] font-semibold">{Math.round(selectedSong.score * 100)}% match</div>
                      <div className="text-[11px] text-[var(--accent-mid)]">Semantic similarity</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="fade-up mb-5.5" style={{ animationDelay: '55ms' }}>
              <p className="text-[11px] font-semibold text-[var(--text-3)] uppercase tracking-[0.09em] mb-3">Listen on</p>
              <div className="flex gap-2 flex-wrap">
                {[
                  { name: 'Spotify', color: '#1DB954', bg: 'rgba(29,185,84,0.08)', getHref: (artist: string, title: string) => `https://open.spotify.com/search/${encodeURIComponent(`${artist} ${title}`)}` },
                  { name: 'Apple Music', color: '#FA2D48', bg: 'rgba(250,45,72,0.07)', getHref: (artist: string, title: string) => `https://music.apple.com/us/search?term=${encodeURIComponent(`${artist} ${title}`)}` },
                  { name: 'YouTube Music', color: '#FF0000', bg: 'rgba(255,0,0,0.07)', getHref: (artist: string, title: string) => `https://music.youtube.com/search?q=${encodeURIComponent(`${artist} ${title}`)}` },
                ].map(svc => (
                  <a 
                    key={svc.name} 
                    href={svc.getHref(selectedSong.song.artist, selectedSong.song.title)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 py-2 px-3.5 border border-[var(--border)] rounded-lg text-[13px] font-medium text-[var(--text-2)] transition-all hover:bg-[var(--surface-2)]"
                    style={{ borderColor: 'var(--border)' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = svc.color; e.currentTarget.style.color = svc.color; e.currentTarget.style.background = svc.bg; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; e.currentTarget.style.background = 'transparent'; }}
                  >
                    {svc.name}
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none" className="opacity-45">
                      <path d="M2 2h8v8M2 10L10 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </a>
                ))}
              </div>
            </div>

            <div className="fade-up p-[16px_18px] bg-[var(--gold-soft)] border border-[oklch(68%_0.155_78_/_0.22)] rounded-xl mb-6.5" style={{ animationDelay: '70ms' }}>
              <p className="text-[11px] font-semibold text-[var(--gold)] uppercase tracking-[0.09em] mb-2">
                {selectedSong.song.sources.includes('sponsored') ? '✦ Featured track' : '✦ Why this matched'}
              </p>
              <p className="text-[14px] text-[var(--text-2)] leading-[1.65]">
                {selectedSong.song.sources.includes('sponsored') 
                  ? 'This track is promoted. It was selected because it shares themes and emotional resonance closely related to your search.'
                  : 'This song was selected based on its semantic similarity to your query. The lyrical themes and emotional resonance align with the meaning you described.'}
              </p>
            </div>
...
            <div className="fade-up border-b border-[var(--border)] mb-6.5" style={{ animationDelay: '90ms' }}>
              <div className="flex">
                <button 
                  className={`tab-btn p-[10px_20px] bg-none border-none text-sm font-semibold cursor-pointer -mb-px transition-colors ${tab === 'lyrics' ? 'text-[var(--accent)] border-b-2 border-[var(--accent)]' : 'text-[var(--text-3)] font-normal'}`}
                  onClick={() => setTab('lyrics')}
                >
                  Lyrics
                </button>
                <button 
                  className={`tab-btn p-[10px_20px] bg-none border-none text-sm font-semibold cursor-pointer -mb-px transition-colors ${tab === 'about' ? 'text-[var(--accent)] border-b-2 border-[var(--accent)]' : 'text-[var(--text-3)] font-normal'}`}
                  onClick={() => setTab('about')}
                >
                  About
                </button>
              </div>
            </div>

            {tab === 'lyrics' && selectedSong.song.lyrics && (
              <div className="stagger-list">
                <div className="mb-6.5">
                  <div className="p-0.5">
                    {selectedSong.song.lyrics.split('\n').map((line, li) => (
                      line.trim() === '' 
                        ? <div key={li} className="h-[0.7em]" />
                        : <p key={li} className="text-base leading-[1.85] text-[var(--text)] select-text">{line}</p>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'about' && (
              <div className="fade-in py-2">
                <p className="text-[15px] text-[var(--text-2)] leading-[1.75] mb-4">
                  <em className="italic">{selectedSong.song.title}</em> by {selectedSong.song.artist}.
                </p>
                
                <h3 className="text-[11px] font-semibold text-[var(--text-3)] uppercase tracking-wider mb-2 mt-6">General</h3>
                <div className="grid grid-cols-2 gap-2.5 mb-4">
                  {[
                    ['Artist', selectedSong.song.artist],
                    ['Sources', selectedSong.song.sources.join(', ')],
                    ['Language', selectedSong.song.language || 'Unknown'],
                    ['Explicit', selectedSong.song.explicit == null ? 'Unknown' : selectedSong.song.explicit ? 'Yes' : 'No'],
                    ['Added', new Date(selectedSong.song.created_at).toLocaleDateString()],
                  ].map(([k, v]) => (
                    <div key={k} className="p-3.5 bg-[var(--surface)] border border-[var(--border-subtle)] rounded-lg">
                      <div className="text-[10px] text-[var(--text-3)] uppercase tracking-wider mb-1 font-semibold">{k}</div>
                      <div className="text-[14px] font-medium">{v}</div>
                    </div>
                  ))}
                </div>

                <h3 className="text-[11px] font-semibold text-[var(--text-3)] uppercase tracking-wider mb-2 mt-6">Lyric Analysis</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-4">
                  {[
                    ['Word Count', selectedSong.song.word_count?.toString()],
                    ['Repetition', selectedSong.song.repetition_score?.toFixed(2)],
                    ['Lexical Diversity', selectedSong.song.lexical_diversity?.toFixed(2)],
                    ['Avg Line Length', selectedSong.song.avg_line_length?.toFixed(1)],
                    ['Rhyme Density', selectedSong.song.rhyme_density?.toFixed(2)],
                  ].map(([k, v]) => v && (
                    <div key={k as string} className="p-3.5 bg-[var(--surface)] border border-[var(--border-subtle)] rounded-lg">
                      <div className="text-[10px] text-[var(--text-3)] uppercase tracking-wider mb-1 font-semibold">{k}</div>
                      <div className="text-[14px] font-medium">{v}</div>
                    </div>
                  ))}
                </div>

                <h3 className="text-[11px] font-semibold text-[var(--text-3)] uppercase tracking-wider mb-2 mt-6">Emotion</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    ['Dominant', selectedSong.song.dominant_emotion],
                    ['Valence', selectedSong.song.valence?.toFixed(2)],
                    ['Arousal', selectedSong.song.arousal?.toFixed(2)],
                  ].map(([k, v]) => v && (
                    <div key={k as string} className="p-3.5 bg-[var(--surface)] border border-[var(--border-subtle)] rounded-lg">
                      <div className="text-[10px] text-[var(--text-3)] uppercase tracking-wider mb-1 font-semibold">{k}</div>
                      <div className="text-[14px] font-medium">{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {screen === 'empty' && (
        <div className="min-h-screen bg-[var(--bg)] flex flex-col">
          <div className="py-[11px] px-6 border-b border-[var(--border-subtle)] flex items-center gap-3">
            <BackBtn onClick={() => setScreen('home')} />
            <Logo small onClick={() => setScreen('home')} />
          </div>
          <div className="flex-1 flex flex-col items-center justify-center py-[60px] px-6 text-center">
            <div className="fade-up w-[72px] h-[72px] rounded-full bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center mb-[22px]">
              <svg width="32" height="32" viewBox="0 0 28 28" fill="none">
                <path d="M14 2 L16.2 9.8 L24 9.8 L17.9 14.4 L20.1 22 L14 17.4 L7.9 22 L10.1 14.4 L4 9.8 L11.8 9.8 Z" stroke="var(--text-3)" strokeWidth="1.3" strokeLinejoin="round" fill="none" strokeDasharray="3 2"/>
              </svg>
            </div>
            <h2 className="fade-up font-brand text-[28px] font-medium mb-4" style={{ animationDelay: '60ms' }}>No spell found</h2>
            <p className="fade-up text-[var(--text-2)] text-[15px] max-w-[340px] leading-[1.65] mb-8" style={{ animationDelay: '110ms' }}>
              Nothing matched your search. Try describing a feeling or scene rather than exact words.
            </p>
            <div className="fade-up stagger-list flex flex-col gap-2 w-full max-w-[360px]" style={{ animationDelay: '150ms' }}>
              {[
                "Describe an emotion or memory",
                "Try a mood tag",
                "Paste lyrics you half-remember",
                "Search for a similar song"
              ].map((s) => (
                <button 
                  key={s} 
                  onClick={() => setScreen('home')}
                  className="p-[12px_18px] border border-[var(--border)] rounded-lg bg-[var(--surface)] text-[var(--text-2)] text-sm cursor-pointer text-left flex items-center gap-2.5 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-all"
                >
                  <span className="text-[var(--accent)] text-lg">✦</span> {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
