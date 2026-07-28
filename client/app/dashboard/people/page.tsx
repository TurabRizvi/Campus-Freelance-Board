'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usersApi } from '@/lib/api'
import { LoadingState, ErrorState, EmptyState } from '@/components/dashboard/Shared'
import { SearchIcon } from '@/components/ui/Icons'
import { ROLE_FLAG_COLOR, ROLE_LABEL } from '@/lib/constants'
import type { UserSearchResult, Role } from '@/types'

const TABS: { value: Role | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'student', label: 'Student' },
  { value: 'teacher', label: 'Teacher / Faculty' },
  { value: 'industry', label: 'Industry Client' },
]

function initials(name: string) {
  const parts = name.trim().split(' ')
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase()
}

export default function PeopleDirectoryPage() {
  const [people, setPeople] = useState<UserSearchResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [role, setRole] = useState<Role | ''>('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    usersApi.getDirectory(role || undefined)
      .then((data) => { if (!cancelled) setPeople(data) })
      .catch((err) => { if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load the directory.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [role])

  const filtered = people.filter((p) =>
    !search.trim() ||
    p.full_name.toLowerCase().includes(search.toLowerCase()) ||
    p.reg_no.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Role tabs — same segmented-pill style as the registration page's role selector */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 8,
          padding: 5,
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          maxWidth: 560,
        }}
      >
        {TABS.map((t) => {
          const active = role === t.value
          return (
            <button
              key={t.label}
              type="button"
              onClick={() => setRole(t.value)}
              style={{
                padding: '10px 6px',
                borderRadius: 7,
                border: 'none',
                fontSize: 12.5,
                fontWeight: 600,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                background: active ? 'var(--surface)' : 'transparent',
                color: active ? 'var(--text)' : 'var(--text-tertiary)',
                boxShadow: active ? '0 2px 10px rgba(0,0,0,0.12)' : 'none',
                transition: 'all 0.25s var(--ease)',
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: t.value ? ROLE_FLAG_COLOR[t.value] : 'var(--text-tertiary)',
                  opacity: active ? 1 : 0.5,
                  transition: 'opacity 0.25s var(--ease)',
                }}
              />
              {t.label}
            </button>
          )
        })}
      </div>

      <div className="field" style={{ maxWidth: 340 }}>
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }}>
            <SearchIcon size={16} />
          </span>
          <input
            type="text"
            placeholder="Search by name or reg. number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 38 }}
          />
        </div>
      </div>

      {loading ? (
        <LoadingState label="Loading people…" />
      ) : error ? (
        <ErrorState message={error} />
      ) : filtered.length === 0 ? (
        <div className="card" style={{ padding: 20 }}>
          <EmptyState title="No one matches" text="Try a different search or role filter." />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }} className="people-grid">
          {filtered.map((p) => (
            <Link key={p.user_id} href={`/dashboard/users/${p.user_id}`} className="card card-hover" style={{ padding: 18, display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="avatar" style={{ width: 44, height: 44, fontSize: 14 }}>{initials(p.full_name)}</span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.full_name}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)', marginTop: 2 }}>{ROLE_LABEL[p.role]} · {p.reg_no}</div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 800px) {
          .people-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 560px) {
          .people-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
