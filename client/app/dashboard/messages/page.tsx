'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { messagesApi, usersApi } from '@/lib/api'
import { LoadingState, ErrorState, EmptyState } from '@/components/dashboard/Shared'
import { PlusIcon, SearchIcon, SpinnerIcon } from '@/components/ui/Icons'
import { ROLE_LABEL } from '@/lib/constants'
import type { Message, UserSearchResult } from '@/types'

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h`
  return `${Math.floor(hrs / 24)}d`
}

function initials(name: string) {
  const parts = name.trim().split(' ')
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase()
}

export default function MessagesInboxPage() {
  const { user } = useAuth()
  const router = useRouter()

  const [conversations, setConversations] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [newMessageOpen, setNewMessageOpen] = useState(false)

  useEffect(() => {
    messagesApi.getInbox()
      .then(setConversations)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load messages.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingState label="Loading messages…" />
  if (error) return <ErrorState message={error} />

  return (
    <div style={{ maxWidth: 700 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <button onClick={() => setNewMessageOpen(true)} className="btn btn-primary" style={{ padding: '9px 18px' }}>
          <PlusIcon size={15} /> New message
        </button>
      </div>

      {conversations.length === 0 ? (
        <div className="card" style={{ padding: 20 }}>
          <EmptyState
            title="No conversations yet"
            text="Start a new message with anyone on the platform."
            action={<button onClick={() => setNewMessageOpen(true)} className="btn btn-primary" style={{ padding: '9px 18px' }}>New message</button>}
          />
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          {conversations.map((m) => {
            const isSender = m.sender_id === user?.user_id
            const other = isSender ? m.receiver : m.sender
            if (!other) return null
            return (
              <div
                key={m.message_id}
                role="button"
                tabIndex={0}
                onClick={() => router.push(`/dashboard/messages/${other.user_id}`)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') router.push(`/dashboard/messages/${other.user_id}`) }}
                className="list-row"
                style={{ width: '100%', textAlign: 'left', cursor: 'pointer', background: !m.is_read && !isSender ? 'color-mix(in srgb, var(--accent) 5%, transparent)' : undefined }}
              >
                <span className="avatar" style={{ width: 40, height: 40, fontSize: 13 }}>{initials(other.full_name)}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700 }}>{other.full_name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-tertiary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {isSender && 'You: '}{m.content}
                  </div>
                </div>
                <span style={{ fontSize: 11, color: 'var(--text-tertiary)', flexShrink: 0 }}>{timeAgo(m.sent_at)}</span>
              </div>
            )
          })}
        </div>
      )}

      {newMessageOpen && <NewMessageModal onClose={() => setNewMessageOpen(false)} />}
    </div>
  )
}

function NewMessageModal({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<UserSearchResult[]>([])
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([])
      return
    }
    setSearching(true)
    const timeout = setTimeout(() => {
      usersApi.search(query)
        .then(setResults)
        .catch(() => setResults([]))
        .finally(() => setSearching(false))
    }, 300)
    return () => clearTimeout(timeout)
  }, [query])

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 420 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Start a new message</h3>
        <div className="field" style={{ marginBottom: 14 }}>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }}>
              <SearchIcon size={15} />
            </span>
            <input
              type="text"
              placeholder="Search by name or reg. number..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
              style={{ paddingLeft: 36 }}
            />
          </div>
        </div>

        <div style={{ maxHeight: 280, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {searching && (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 16 }}><SpinnerIcon size={16} /></div>
          )}
          {!searching && query.trim().length >= 2 && results.length === 0 && (
            <p style={{ fontSize: 13, color: 'var(--text-tertiary)', textAlign: 'center', padding: 16 }}>No one found.</p>
          )}
          {results.map((u) => (
            <div
              key={u.user_id}
              role="button"
              tabIndex={0}
              onClick={() => router.push(`/dashboard/messages/${u.user_id}`)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') router.push(`/dashboard/messages/${u.user_id}`) }}
              style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 8px', borderRadius: 8, cursor: 'pointer' }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
            >
              <span className="avatar" style={{ width: 34, height: 34, fontSize: 11 }}>{initials(u.full_name)}</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{u.full_name}</div>
                <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{ROLE_LABEL[u.role]} · {u.reg_no}</div>
              </div>
            </div>
          ))}
        </div>

        <button onClick={onClose} className="btn btn-outline" style={{ padding: '9px 18px', marginTop: 16, width: '100%', justifyContent: 'center' }}>
          Cancel
        </button>
      </div>
    </div>
  )
}
