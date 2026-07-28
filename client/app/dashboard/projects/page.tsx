'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { projectsApi } from '@/lib/api'
import { LoadingState, ErrorState, EmptyState } from '@/components/dashboard/Shared'
import { ProjectFlagDot } from '@/components/features/FlagDot'
import { SearchIcon, ClockIcon, ShieldIcon, PlusIcon } from '@/components/ui/Icons'
import type { Project } from '@/types'

const STATUS_TABS = [
  { value: 'open', label: 'Open' },
  { value: '', label: 'All' },
]

function daysLeft(deadline: string) {
  const diff = new Date(deadline).getTime() - Date.now()
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
  if (days < 0) return 'Deadline passed'
  if (days === 0) return 'Due today'
  return `${days} day${days === 1 ? '' : 's'} left`
}

export default function BrowseProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState('open')
  const [flag, setFlag] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    const timeout = setTimeout(async () => {
      try {
        const data = await projectsApi.getAll({
          ...(status && { status }),
          ...(flag && { flag }),
          ...(search && { search }),
        })
        // Safety net alongside the backend fix: never show an "open"
        // project whose deadline has already passed, even if something
        // upstream hasn't excluded it.
        const filtered = status === 'open'
          ? data.filter((p) => new Date(p.deadline).getTime() >= Date.now())
          : data
        if (!cancelled) setProjects(filtered)
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load projects.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, 300) // debounce search typing

    return () => { cancelled = true; clearTimeout(timeout) }
  }, [status, flag, search])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Link href="/dashboard/projects/new" className="btn btn-primary" style={{ padding: '9px 18px' }}>
          <PlusIcon size={15} /> Post a project
        </Link>
      </div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="field" style={{ flex: 1, minWidth: 220 }}>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }}>
              <SearchIcon size={16} />
            </span>
            <input
              type="text"
              placeholder="Search projects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: 38 }}
            />
          </div>
        </div>

        <select value={flag} onChange={(e) => setFlag(e.target.value)} style={{ width: 160 }}>
          <option value="">All sources</option>
          <option value="blue">Student</option>
          <option value="orange">Teacher</option>
          <option value="red">Industry</option>
        </select>
      </div>

      <div className="tab-bar">
        {STATUS_TABS.map((t) => (
          <button
            key={t.label}
            onClick={() => setStatus(t.value)}
            className={`tab-item${status === t.value ? ' active' : ''}`}
            style={{ background: 'none', border: 'none', borderBottom: '2px solid transparent' }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState label="Loading projects…" />
      ) : error ? (
        <ErrorState message={error} />
      ) : projects.length === 0 ? (
        <EmptyState title="No projects match those filters" text="Try a different search or clear the filters." />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }} className="project-grid">
          {projects.map((p) => (
            <Link key={p.project_id} href={`/dashboard/projects/${p.project_id}`} className="card card-hover" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                <ProjectFlagDot flag={p.flag} />
                {p.visibility === 'restricted' && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10.5, color: 'var(--accent-purple)', fontWeight: 700 }}>
                    <ShieldIcon size={12} /> Certified only
                  </span>
                )}
              </div>

              <h3 style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.35 }}>{p.title}</h3>
              <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {p.description}
              </p>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                <span style={{ fontSize: 13, fontWeight: 700 }}>
                  Rs {p.budget_min.toLocaleString()}–{p.budget_max.toLocaleString()}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, color: 'var(--text-tertiary)' }}>
                  <ClockIcon size={13} /> {daysLeft(p.deadline)}
                </span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                {p._count?.proposals ?? 0} proposal{(p._count?.proposals ?? 0) === 1 ? '' : 's'} · posted by {p.poster?.full_name}
              </div>
            </Link>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 800px) {
          .project-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
