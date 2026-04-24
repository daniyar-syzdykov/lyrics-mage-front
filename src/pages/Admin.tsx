import { useState, useEffect } from 'react'
import { triggerIngest, listScorers, cancelJob, getHealth, listTags } from '../api'
import type { JobStatus, Scorer, HealthResponse, TagWithCount } from '../types'
import { Logo, BackBtn } from '../components/Atoms'
import { useNavigate } from 'react-router-dom'
import { useWebSocket } from '../context/WebSocketContext'

const JOB_STATUS_COLORS: Record<JobStatus['status'], { bg: string; color: string; label: string }> = {
  complete:    { bg: 'var(--success-bg)', color: 'var(--success-text)', label: 'Complete'    },
  in_progress: { bg: 'var(--warning-bg)', color: 'var(--warning-text)', label: 'In progress' },
  queued:      { bg: 'var(--surface-2)',  color: 'var(--text-3)',       label: 'Queued'      },
  deferred:    { bg: 'var(--orange-bg)',  color: 'var(--orange-text)',  label: 'Deferred'    },
  cancelled:   { bg: 'var(--error-bg)',   color: 'var(--error-text)',   label: 'Cancelled'   },
  not_found:   { bg: 'var(--error-bg)',   color: 'var(--error-text)',   label: 'Not found'   },
}

function fmt(iso: string | null) {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export default function Admin() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<'jobs' | 'tags' | 'scorers' | 'health'>('jobs')
  const { send, jobsFeed: jobs, connected } = useWebSocket()
  const [scorers, setScorers] = useState<Scorer[]>([])
  const [defaultScorer, setDefaultScorer] = useState('')
  const [healthData, setHealthData] = useState<HealthResponse | null>(null)
  const [tagsData, setTagsData] = useState<TagWithCount[]>([])
  const [ingesting, setIngesting] = useState(false)
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  
  const [showIngestModal, setShowIngestModal] = useState(false)
  const [ingestType, setIngestType] = useState<'csv' | 'genius'>('csv')
  const [ingestPath, setIngestPath] = useState('')
  const [ingestArtist, setIngestArtist] = useState('')
  const [ingestCount, setIngestCount] = useState<number>(10)
  const [forceReingest, setForceReingest] = useState(false)

  const showToast = (msg: string) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(null), 3000)
  }

  async function loadHealth() {
    try {
      const h = await getHealth()
      setHealthData(h)
    } catch (err) {
      console.error('Health check failed', err)
      setHealthData(null)
    }
  }

  async function loadTags() {
    try {
      const t = await listTags()
      setTagsData(t.tags)
    } catch (err) {
      console.error('Failed to load tags', err)
    }
  }

  useEffect(() => {
    listScorers()
      .then(data => { setScorers(data.scorers); setDefaultScorer(data.default) })
      .catch(() => {})
    loadHealth()
    loadTags()
    
    const interval = setInterval(() => {
      if (tab === 'health') loadHealth()
      if (tab === 'tags') loadTags()
    }, 5000)
    return () => clearInterval(interval)
  }, [tab])

  useEffect(() => {
    if (tab === 'jobs' && connected) {
      send({ type: 'jobs_watch' })
    } else {
      send({ type: 'jobs_unwatch' })
    }
    return () => {
      send({ type: 'jobs_unwatch' })
    }
  }, [tab, connected, send])

  const handleCancelJob = async (job_id: string) => {
    try {
      await cancelJob(job_id)
      showToast('Job cancelled — ' + job_id)
    } catch (err) {
      showToast('Failed to cancel job')
    }
  }

  const handleIngestSubmit = async () => {
    setIngesting(true)
    setShowIngestModal(false)
    try {
      const res = await triggerIngest({
        type: ingestType,
        params: ingestType === 'csv' 
          ? (ingestPath.trim() ? { path: ingestPath.trim() } : undefined)
          : { artist_name: ingestArtist.trim(), number_of_songs: ingestCount },
        force_reingest: forceReingest
      })
      showToast('Ingestion job queued — ' + res.job_id)
    } catch (err) {
      showToast('Failed to trigger ingest')
    } finally {
      setIngesting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-[var(--bg-glass)] backdrop-blur-[18px] border-b border-[var(--border-subtle)]">
        <div className="max-w-[960px] mx-auto py-[11px] px-6 flex items-center gap-3.5">
          <BackBtn onClick={() => navigate('/')} />
          <Logo small onClick={() => navigate('/')} />
          <span className="text-[12px] font-semibold text-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-[3px] rounded-full uppercase tracking-[0.07em]">Admin</span>
          <div className="flex-1" />
          <button
            onClick={() => setShowIngestModal(true)}
            disabled={ingesting}
            className={`flex items-center gap-[7px] py-2 px-[18px] border-none rounded-[9px] text-[13px] font-medium transition-colors ${ingesting ? 'bg-[var(--surface-2)] text-[var(--text-3)] cursor-default' : 'bg-[var(--accent)] text-white cursor-pointer hover:bg-[var(--accent-hover)]'}`}
          >            <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
              <path d="M7 1v6M4 4l3-3 3 3M2 10h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {ingesting ? 'Queuing…' : 'Run ingest'}
          </button>
        </div>
      </div>

      <div className="max-w-[960px] mx-auto py-6 px-6 pb-16">
        {/* Tab bar */}
        <div className="flex border-b border-[var(--border)] mb-7">
          {(['jobs', 'tags', 'scorers', 'health'] as const).map((id) => (
            <button 
              key={id} 
              className={`tab-btn py-2.5 px-[22px] border-none bg-none text-[14px] cursor-pointer -mb-px flex items-center transition-colors ${tab === id ? 'font-semibold text-[var(--accent)] border-b-2 border-[var(--accent)]' : 'font-normal text-[var(--text-3)]'}`}
              onClick={() => setTab(id)}
            >
              {id.charAt(0).toUpperCase() + id.slice(1)}
              {id === 'jobs' && (
                <span className="ml-1.5 text-[11px] font-semibold bg-[var(--surface-2)] text-[var(--text-3)] rounded-full px-[7px] py-[1px]">
                  {jobs.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* JOBS */}
        {tab === 'jobs' && (
          <div className="stagger-list flex flex-col gap-2">
            {!connected && <p className="text-[var(--text-3)] text-[14px] italic">Connecting to server…</p>}
            {connected && jobs.length === 0 && <p className="text-[var(--text-3)] text-[14px] italic">No jobs found.</p>}
            {jobs.map(job => {
              const sc = JOB_STATUS_COLORS[job.status] || JOB_STATUS_COLORS.queued;
              return (
                <div key={job.job_id} className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-[14px] py-4 px-5 shadow-[0_1px_4px_oklch(0%_0_0_/_0.04)]">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex-1">
                      <div className="flex items-center gap-2.5 mb-2">
                        <span className="font-mono text-[13px] font-semibold text-[var(--text)]">{job.job_id}</span>
                        <span className="px-2.5 py-[2px] rounded-full text-[11px] font-semibold" style={{ background: sc.bg, color: sc.color }}>
                          {sc.label}
                        </span>
                        {(job.status === 'queued' || job.status === 'in_progress') && (
                          <button 
                            onClick={() => handleCancelJob(job.job_id)} 
                            className="ml-auto py-[3px] px-2.5 border border-[var(--error-text)] border-opacity-30 rounded-md bg-[var(--error-bg)] text-[var(--error-text)] text-[11px] font-semibold cursor-pointer font-ui transition-colors hover:bg-[var(--error-text)] hover:bg-opacity-10"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-x-5 gap-y-1">
                        {[
                          ['Triggered', fmt(job.triggered_at)],
                          ['Started',   fmt(job.started_at)],
                          ['Completed', fmt(job.completed_at)],
                          ['Processed', job.songs_processed != null ? `${job.songs_processed.toLocaleString()} songs` : '—'],
                        ].map(([k,v]) => (
                          <div key={k} className="flex gap-1.5 text-[12px]">
                            <span className="text-[var(--text-3)] min-w-[70px]">{k}</span>
                            <span className="text-[var(--text-2)] font-medium">{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    {job.status === 'in_progress' && job.songs_processed != null && (
                      <div className="flex flex-col items-end gap-1 shrink-0 mt-2 sm:mt-0">
                        <span className="text-[12px] text-[var(--text-3)]">Progress</span>
                        <div className="w-[120px] h-[5px] rounded-full bg-[var(--surface-2)] overflow-hidden">
                          <div 
                            className="h-full bg-[var(--accent)] rounded-full animate-[glow-pulse_1.5s_ease-in-out_infinite]"
                            style={{ width: `${Math.min(100, (job.songs_processed / 4000) * 100)}%` }} 
                          />
                        </div>
                        <span className="text-[11px] text-[var(--accent)] font-semibold">{job.songs_processed.toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                  {job.errors && job.errors.length > 0 && (
                    <div className="mt-2.5 py-2 px-3 bg-[var(--error-bg)] border border-[var(--error-text)] border-opacity-30 rounded-lg text-[12px] text-[var(--error-text)]">
                      {job.errors.map((e,i) => <div key={i}>⚠ {e}</div>)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* TAGS */}
        {tab === 'tags' && (
          <div className="stagger-list flex flex-col gap-2.5">
            {tagsData.length === 0 && <p className="text-[var(--text-3)] text-[14px] italic">No tags found.</p>}
            {tagsData.map(t => (
              <div key={t.tag} className="flex items-center justify-between bg-[var(--surface)] border border-[var(--border-subtle)] rounded-[14px] py-4 px-[22px] shadow-[0_1px_4px_oklch(0%_0_0_/_0.04)]">
                <span className="font-medium text-[15px]">{t.tag}</span>
                <span className="text-[13px] font-semibold text-[var(--text-3)] bg-[var(--surface-2)] px-2.5 py-1 rounded-full">
                  {t.count.toLocaleString()} {t.count === 1 ? 'song' : 'songs'}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* SCORERS */}
        {tab === 'scorers' && (
          <div className="stagger-list flex flex-col gap-2.5">
            {scorers.length === 0 && <p className="text-[var(--text-3)] text-[14px] italic">Loading scorers…</p>}
            {scorers.map(s => (
              <div key={s.name} className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-[14px] py-5 px-[22px] shadow-[0_1px_4px_oklch(0%_0_0_/_0.04)]">
                <div className="flex items-center gap-2.5 mb-2.5">
                  <span className="font-mono text-[14px] font-bold text-[var(--text)]">{s.name}</span>
                  {s.name === defaultScorer && (
                    <span className="text-[11px] font-semibold text-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-[2px] rounded-full">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-[14px] text-[var(--text-2)] leading-[1.6] mb-3.5">{s.description}</p>
                <div className="flex gap-5 flex-wrap">
                  <div>
                    <span className="text-[11px] text-[var(--text-3)] uppercase tracking-[0.08em]">Model</span>
                    <div className="text-[13px] font-mono text-[var(--text-2)] mt-0.5">{s.model}</div>
                  </div>
                  {s.dimensions && (
                    <div>
                      <span className="text-[11px] text-[var(--text-3)] uppercase tracking-[0.08em]">Dimensions</span>
                      <div className="text-[13px] font-mono text-[var(--text-2)] mt-0.5">{s.dimensions.toLocaleString()}</div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* HEALTH */}
        {tab === 'health' && (
          <div className="fade-in">
            <div 
              className="flex items-center gap-4 p-6 bg-[var(--surface)] border-[1.5px] rounded-2xl mb-6 shadow-[0_1px_4px_oklch(0%_0_0_/_0.04)]"
              style={{ borderColor: healthData?.status === 'healthy' ? 'var(--success-text)' : healthData ? 'var(--error-text)' : 'var(--border)' }}
            >
              <div 
                className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
                style={{ background: healthData?.status === 'healthy' ? 'var(--success-bg)' : healthData ? 'var(--error-bg)' : 'var(--surface-2)' }}
              >
                {healthData?.status === 'healthy'
                  ? <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M5 12l5 5L19 7" stroke="var(--success-text)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  : <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 8v4M12 16h.01" stroke={healthData ? "var(--error-text)" : "var(--text-3)"} strokeWidth="2" strokeLinecap="round"/><circle cx="12" cy="12" r="9" stroke={healthData ? "var(--error-text)" : "var(--text-3)"} strokeWidth="2"/></svg>
                }
              </div>
              <div>
                <div 
                  className="text-[16px] font-semibold mb-[3px]"
                  style={{ color: healthData?.status === 'healthy' ? 'var(--success-text)' : healthData ? 'var(--error-text)' : 'var(--text)' }}
                >
                  {healthData?.status === 'healthy' ? 'All systems operational' : healthData ? 'Service degraded' : 'Checking systems…'}
                </div>
                <div className="text-[13px] text-[var(--text-3)]">
                  {healthData ? `Version ${healthData.version}` : 'Connecting to health endpoint…'}
                </div>
              </div>
              <div className="ml-auto">
                <button 
                  onClick={() => loadHealth()} 
                  className="py-[7px] px-3.5 border border-[var(--border)] rounded-lg bg-[var(--surface-2)] text-[var(--text-2)] text-[12px] cursor-pointer font-ui transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  Refresh
                </button>
              </div>
            </div>

            {healthData && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {(Object.entries(healthData.checks) as [keyof HealthResponse['checks'], HealthResponse['checks'][keyof HealthResponse['checks']]][]).map(([name, check]) => (
                  <div key={name} className="p-5 bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl shadow-[0_1px_4px_oklch(0%_0_0_/_0.04)]">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-bold text-[var(--text-3)] uppercase tracking-wider">{name}</span>
                      <span className={`w-2 h-2 rounded-full ${check.status === 'healthy' ? 'bg-[var(--success-text)]' : 'bg-[var(--error-text)]'}`} />
                    </div>
                    <div className="flex items-baseline gap-1.5 mb-1">
                      <span className="text-[20px] font-semibold tabular-nums">{check.latency_ms}</span>
                      <span className="text-[12px] text-[var(--text-3)]">ms</span>
                    </div>
                    <div className={`text-[12px] ${check.status === 'healthy' ? 'text-[var(--success-text)]' : 'text-[var(--error-text)]'}`}>
                      {check.status === 'healthy' ? 'Operational' : check.error || 'Error'}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-2.5">
              {[
                ['Base URL', 'http://localhost:8000'],
                ['Version', healthData?.version || 'v0.1.0'],
                ['Environment', 'Development'],
                ['System Time', new Date().toLocaleTimeString()]
              ].map(([k,v]) => (
                <div key={k} className="py-3.5 px-4 bg-[var(--surface)] border border-[var(--border-subtle)] rounded-[10px] shadow-[0_1px_4px_oklch(0%_0_0_/_0.04)]">
                  <div className="text-[10px] text-[var(--text-3)] uppercase tracking-[0.09em] mb-1.5 font-semibold">{k}</div>
                  <div className={`text-[13px] font-semibold text-[var(--text)] ${k === 'Base URL' || k === 'Version' ? 'font-mono' : 'font-ui'}`}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Ingest Modal */}
      {showIngestModal && (
        <>
          <div className="fixed inset-0 bg-[oklch(0%_0_0_/_0.28)] backdrop-blur-[4px] z-[80] fade-in" onClick={() => setShowIngestModal(false)} />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[400px] bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 z-[90] shadow-[0_12px_48px_oklch(0%_0_0_/_0.15)] fade-up">
            <h2 className="text-[18px] font-semibold mb-4">Run Ingestion</h2>
            
            <div className="mb-4">
              <label className="block text-[12px] font-semibold text-[var(--text-3)] uppercase tracking-wider mb-2">Source Type</label>
              <div className="flex gap-2">
                <button onClick={() => setIngestType('csv')} className={`flex-1 py-2 rounded-lg border cursor-pointer transition-colors ${ingestType === 'csv' ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium' : 'border-[var(--border)] text-[var(--text-2)] hover:border-[var(--accent-focus)]'}`}>CSV</button>
                <button onClick={() => setIngestType('genius')} className={`flex-1 py-2 rounded-lg border cursor-pointer transition-colors ${ingestType === 'genius' ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium' : 'border-[var(--border)] text-[var(--text-2)] hover:border-[var(--accent-focus)]'}`}>Genius</button>
              </div>
            </div>

            {ingestType === 'csv' && (
              <div className="mb-4">
                <label className="block text-[12px] font-semibold text-[var(--text-3)] uppercase tracking-wider mb-2">CSV Path (Optional)</label>
                <input value={ingestPath} onChange={e => setIngestPath(e.target.value)} placeholder="e.g. data/songs.csv" className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg py-2 px-3 text-[14px] text-[var(--text)] focus:border-[var(--accent-focus)] outline-none transition-colors" />
              </div>
            )}

            {ingestType === 'genius' && (
              <>
                <div className="mb-4">
                  <label className="block text-[12px] font-semibold text-[var(--text-3)] uppercase tracking-wider mb-2">Artist Name</label>
                  <input value={ingestArtist} onChange={e => setIngestArtist(e.target.value)} placeholder="e.g. The Beatles" className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg py-2 px-3 text-[14px] text-[var(--text)] focus:border-[var(--accent-focus)] outline-none transition-colors" />
                </div>
                <div className="mb-4">
                  <label className="block text-[12px] font-semibold text-[var(--text-3)] uppercase tracking-wider mb-2">Number of Songs</label>
                  <input type="number" min="1" max="50" value={ingestCount} onChange={e => setIngestCount(Number(e.target.value))} className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg py-2 px-3 text-[14px] text-[var(--text)] focus:border-[var(--accent-focus)] outline-none transition-colors" />
                </div>
              </>
            )}

            <div className="mb-6 flex items-center gap-2 cursor-pointer" onClick={() => setForceReingest(!forceReingest)}>
              <input type="checkbox" checked={forceReingest} readOnly className="accent-[var(--accent)] w-4 h-4 cursor-pointer" />
              <span className="text-[13px] text-[var(--text-2)] select-none">Force re-ingest existing songs</span>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setShowIngestModal(false)} className="flex-1 py-2.5 rounded-lg border border-[var(--border)] text-[var(--text-2)] font-medium hover:bg-[var(--surface-2)] cursor-pointer transition-colors">Cancel</button>
              <button onClick={handleIngestSubmit} disabled={ingesting || (ingestType === 'genius' && !ingestArtist.trim())} className="flex-1 py-2.5 rounded-lg border border-transparent bg-[var(--accent)] text-white font-medium hover:bg-[var(--accent-hover)] cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                {ingesting ? 'Queuing…' : 'Start Ingest'}
              </button>
            </div>
          </div>
        </>
      )}

      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-7 left-1/2 -translate-x-1/2 bg-[var(--text)] text-[var(--bg)] py-2.5 px-5 rounded-[10px] text-[13px] font-medium z-[9000] shadow-[0_8px_24px_oklch(0%_0_0_/_0.2)] animate-[fadeUp_0.3s_ease]">
          {toastMsg}
        </div>
      )}
    </div>
  )
}
