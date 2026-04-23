import { useState, useEffect, useRef } from 'react'
import { triggerIngest, listJobs, getJob, listScorers } from '../api'
import type { JobStatus, Scorer } from '../types'

const STATUS_COLOR: Record<JobStatus['status'], string> = {
  queued: 'text-yellow-400',
  in_progress: 'text-blue-400',
  complete: 'text-green-400',
  deferred: 'text-orange-400',
  not_found: 'text-red-400',
}

export default function Admin() {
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
    <div className="space-y-10">
      <div>
        <h1 className="text-xl font-semibold mb-6">Admin</h1>

        {/* Ingestion */}
        <section className="mb-10">
          <h2 className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-3">
            Ingestion
          </h2>
          <button
            onClick={handleIngest}
            disabled={ingestLoading}
            className="px-4 py-2 bg-violet-700 hover:bg-violet-600 disabled:opacity-50 rounded text-sm font-medium transition-colors"
          >
            {ingestLoading ? 'Triggering…' : 'Trigger ingest'}
          </button>
          {ingestError && <p className="text-red-400 text-sm mt-2">{ingestError}</p>}
          {activeJobId && (
            <p className="text-blue-400 text-sm mt-2">
              Job <span className="font-mono">{activeJobId.slice(0, 12)}…</span> running…
            </p>
          )}
        </section>

        {/* Jobs */}
        <section className="mb-10">
          <h2 className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-3">
            Jobs
          </h2>
          {jobs.length === 0 ? (
            <p className="text-zinc-600 text-sm">No jobs yet.</p>
          ) : (
            <ul className="space-y-2">
              {jobs.map(job => (
                <li key={job.job_id} className="bg-zinc-900 rounded px-4 py-3 text-sm">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-zinc-400 text-xs">
                      {job.job_id.slice(0, 12)}…
                    </span>
                    <span className={STATUS_COLOR[job.status]}>{job.status}</span>
                  </div>
                  <div className="text-zinc-600 text-xs flex gap-4">
                    <span>{new Date(job.triggered_at).toLocaleString()}</span>
                    {job.songs_processed != null && (
                      <span>{job.songs_processed} songs processed</span>
                    )}
                    {job.errors.length > 0 && (
                      <span className="text-red-400">{job.errors.length} errors</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Scorers */}
        <section>
          <h2 className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-3">
            Scorers
            {defaultScorer && (
              <span className="text-zinc-600 normal-case font-normal ml-2">
                (default: {defaultScorer})
              </span>
            )}
          </h2>
          {scorers.length === 0 ? (
            <p className="text-zinc-600 text-sm">Loading…</p>
          ) : (
            <ul className="space-y-2">
              {scorers.map(s => (
                <li key={s.name} className="bg-zinc-900 rounded px-4 py-3 text-sm">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium">{s.name}</span>
                    <span className="text-zinc-500 font-mono text-xs">
                      {s.model} · {s.dimensions}d
                    </span>
                  </div>
                  <p className="text-zinc-500 text-xs">{s.description}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
