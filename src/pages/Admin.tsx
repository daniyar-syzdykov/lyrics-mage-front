import { useState, useEffect, useRef } from 'react'
import { triggerIngest, listJobs, getJob, listScorers } from '../api'
import type { JobStatus, Scorer } from '../types'
import { Logo, BackBtn } from '../components/Atoms'
import { useNavigate } from 'react-router-dom'

const STATUS_COLOR: Record<JobStatus['status'], string> = {
  queued: 'text-amber-500',
  in_progress: 'text-blue-500',
  complete: 'text-green-500',
  deferred: 'text-orange-500',
  not_found: 'text-red-500',
}

export default function Admin() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<JobStatus[]>([])
  const [scorers, setScorers] = useState<Scorer[]>([])
  const [defaultScorer, setDefaultScorer] = useState('')
  const [ingestLoading, setIngestLoading] = useState(false)
  const [ingestError, setIngestError] = useState<string | null>(null)
  const [activeJobId, setActiveJobId] = useState<string | null>(null)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  async function loadJobs() {
    try {
      const data = await listJobs()
      setJobs(data.jobs)
    } catch {
      // silent background refresh failure
    }
  }

  // Initial load + 5s jobs refresh
  useEffect(() => {
    loadJobs()
    listScorers()
      .then(data => { setScorers(data.scorers); setDefaultScorer(data.default) })
      .catch(() => {})
    const interval = setInterval(loadJobs, 5000)
    return () => clearInterval(interval)
  }, [])

  // 2s poll for active job until done
  useEffect(() => {
    if (!activeJobId) return
    pollRef.current = setInterval(async () => {
      try {
        const job = await getJob(activeJobId)
        if (job.status === 'complete' || job.status === 'deferred') {
          clearInterval(pollRef.current!)
          setActiveJobId(null)
          loadJobs()
        }
      } catch {
        clearInterval(pollRef.current!)
        setActiveJobId(null)
      }
    }, 2000)
    return () => { if (pollRef.current) clearInterval(pollRef.current) }
  }, [activeJobId])

  async function handleIngest() {
    setIngestLoading(true)
    setIngestError(null)
    try {
      const res = await triggerIngest()
      setActiveJobId(res.job_id)
      loadJobs()
    } catch (err) {
      setIngestError(err instanceof Error ? err.message : 'Ingest failed')
    } finally {
      setIngestLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <div className="sticky top-0 z-50 bg-[oklch(98.5%_0.007_285_/_0.88)] backdrop-blur-[18px] border-b border-[var(--border-subtle)]">
        <div className="max-w-[920px] mx-auto py-[11px] px-6 flex items-center gap-3.5">
          <BackBtn onClick={() => navigate('/')} />
          <Logo small onClick={() => navigate('/')} />
          <div className="flex-1" />
          <button 
            onClick={() => navigate('/songs')}
            className="text-[13px] text-[var(--text-3)] hover:text-[var(--text)] transition-colors"
          >
            Library
          </button>
        </div>
      </div>

      <div className="max-w-[920px] mx-auto py-[22px] px-6">
        <h1 className="font-brand text-[28px] font-medium mb-8">Admin</h1>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_310px] gap-10">
          <div className="space-y-10">
            {/* Jobs */}
            <section>
              <h2 className="text-[11px] font-semibold text-[var(--text-3)] uppercase tracking-[0.09em] mb-4">
                Recent Jobs
              </h2>
              {jobs.length === 0 ? (
                <p className="text-[var(--text-3)] text-sm italic">No jobs yet.</p>
              ) : (
                <div className="stagger-list flex flex-col gap-2">
                  {jobs.map(job => (
                    <div key={job.job_id} className="p-4 bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl text-sm shadow-[0_1px_4px_oklch(0%_0_0_/_0.04)]">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-[var(--text-3)] text-[11px] bg-[var(--surface-2)] px-2 py-0.5 rounded border border-[var(--border-subtle)]">
                          {job.job_id.slice(0, 12)}…
                        </span>
                        <span className={`font-medium ${STATUS_COLOR[job.status]}`}>{job.status}</span>
                      </div>
                      <div className="text-[var(--text-2)] text-xs flex flex-wrap gap-x-4 gap-y-1">
                        <span>{new Date(job.triggered_at).toLocaleString()}</span>
                        {job.songs_processed != null && (
                          <span className="text-[var(--text-3)]">{job.songs_processed} songs processed</span>
                        )}
                        {job.errors.length > 0 && (
                          <span className="text-red-500 font-medium">{job.errors.length} errors</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Scorers */}
            <section>
              <h2 className="text-[11px] font-semibold text-[var(--text-3)] uppercase tracking-[0.09em] mb-4 flex items-center gap-2">
                Available Scorers
                {defaultScorer && (
                  <span className="text-[var(--text-3)] normal-case font-normal text-[10px] bg-[var(--surface-3)] px-1.5 py-0.5 rounded">
                    Default: {defaultScorer}
                  </span>
                )}
              </h2>
              {scorers.length === 0 ? (
                <p className="text-[var(--text-3)] text-sm italic">Loading scorers…</p>
              ) : (
                <div className="stagger-list flex flex-col gap-2">
                  {scorers.map(s => (
                    <div key={s.name} className="p-4 bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl text-sm shadow-[0_1px_4px_oklch(0%_0_0_/_0.04)]">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-[var(--text)]">{s.name}</span>
                        <span className="text-[var(--text-3)] font-mono text-[11px]">
                          {s.model} · {s.dimensions}d
                        </span>
                      </div>
                      <p className="text-[var(--text-2)] text-xs leading-relaxed">{s.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <aside className="space-y-6">
            {/* Ingestion */}
            <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-[0_4px_20px_oklch(0%_0_0_/_0.06)]">
              <h2 className="text-[11px] font-semibold text-[var(--text-3)] uppercase tracking-[0.09em] mb-4">
                Maintenance
              </h2>
              <button
                onClick={handleIngest}
                disabled={ingestLoading}
                className="w-full py-2.5 px-4 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white disabled:opacity-50 rounded-lg text-sm font-medium transition-all shadow-sm"
              >
                {ingestLoading ? 'Triggering…' : 'Trigger ingest'}
              </button>
              {ingestError && <p className="text-red-500 text-xs mt-3 bg-red-50 p-2 rounded border border-red-100">{ingestError}</p>}
              {activeJobId && (
                <p className="text-blue-500 text-xs mt-3 flex items-center gap-2">
                  <span className="animate-pulse">●</span>
                  Job <span className="font-mono">{activeJobId.slice(0, 8)}…</span> running
                </p>
              )}
              <p className="text-[11px] text-[var(--text-3)] mt-4 leading-relaxed">
                Triggering ingest will scan all sources and update the search index. This may take a few minutes.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}
