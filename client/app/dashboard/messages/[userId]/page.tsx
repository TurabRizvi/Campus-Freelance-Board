'use client'

import { useEffect, useRef, useState, FormEvent } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { messagesApi, usersApi } from '@/lib/api'
import { LoadingState, ErrorState } from '@/components/dashboard/Shared'
import { SendIcon, CloseIcon } from '@/components/ui/Icons'
import { ROLE_LABEL } from '@/lib/constants'
import type { Message, UserProfileDetail } from '@/types'

function initials(name: string) {
  const parts = name.trim().split(' ')
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase()
}

export default function ConversationPage() {
  const { userId } = useParams<{ userId: string }>()
  const router = useRouter()
  const { user } = useAuth()

  const [otherUser, setOtherUser] = useState<UserProfileDetail | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)

  const bottomRef = useRef<HTMLDivElement>(null)
  const otherId = parseInt(userId)

  const loadMessages = async (silent = false) => {
    try {
      const data = await messagesApi.getConversation(otherId)
      setMessages(data)
    } catch (err) {
      if (!silent) setError(err instanceof Error ? err.message : 'Failed to load conversation.')
    }
  }

  useEffect(() => {
    let cancelled = false

    async function init() {
      try {
        const [profile] = await Promise.all([usersApi.getProfile(otherId), loadMessages()])
        if (!cancelled) setOtherUser(profile)
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load this conversation.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    init()

    // Lightweight polling for new messages. Socket.io is planned for
    // real-time delivery later — this keeps things working in the
    // meantime without needing that infrastructure yet.
    const interval = setInterval(() => loadMessages(true), 4000)
    return () => { cancelled = true; clearInterval(interval) }
  }, [otherId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (e: FormEvent) => {
    e.preventDefault()
    if (!draft.trim()) return
    setSending(true)
    const content = draft
    setDraft('')
    try {
      await messagesApi.send({ receiver_id: otherId, content })
      await loadMessages(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message.')
      setDraft(content)
    } finally {
      setSending(false)
    }
  }

  const handleDeleteMessage = async (messageId: number) => {
    const prev = messages
    setMessages((cur) => cur.filter((m) => m.message_id !== messageId))
    try {
      await messagesApi.remove(messageId)
    } catch (err) {
      setMessages(prev) // restore on failure
      setError(err instanceof Error ? err.message : 'Failed to delete message.')
    }
  }

  if (loading) return <LoadingState label="Loading conversation…" />
  if (error && !otherUser) return <ErrorState message={error} />

  return (
    <div className="card" style={{ maxWidth: 720, display: 'flex', flexDirection: 'column', height: 'calc(100vh - 160px)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
        <button onClick={() => router.push('/dashboard/messages')} style={{ background: 'none', border: 'none', fontSize: 13, color: 'var(--text-secondary)' }}>
          ←
        </button>
        <span className="avatar" style={{ width: 36, height: 36, fontSize: 12 }}>
          {otherUser ? initials(otherUser.full_name) : '··'}
        </span>
        <div>
          <Link href={`/dashboard/users/${otherId}`} className="underline-grow" style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
            {otherUser?.full_name}
          </Link>
          <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{otherUser ? ROLE_LABEL[otherUser.role] : ''}</div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {messages.length === 0 ? (
          <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 13 }}>
            No messages yet — say hello.
          </div>
        ) : (
          messages.map((m) => {
            const isMine = m.sender_id === user?.user_id
            return (
              <div
                key={m.message_id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: isMine ? 'flex-end' : 'flex-start',
                  maxWidth: '78%',
                  marginLeft: isMine ? 'auto' : 0,
                  marginRight: isMine ? 0 : 'auto',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {isMine && (
                    <button
                      onClick={() => handleDeleteMessage(m.message_id)}
                      aria-label="Delete message"
                      style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', opacity: 0.6, display: 'flex', flexShrink: 0 }}
                    >
                      <CloseIcon size={12} />
                    </button>
                  )}
                  <div className={`chat-bubble ${isMine ? 'sent' : 'received'}`}>{m.content}</div>
                </div>
                <span style={{ fontSize: 10, color: 'var(--text-tertiary)', marginTop: 3 }}>
                  {new Date(m.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            )
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} style={{ display: 'flex', gap: 10, padding: 14, borderTop: '1px solid var(--border)' }}>
        <input
          type="text"
          placeholder="Type a message..."
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          style={{
            flex: 1,
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            borderRadius: 999,
            padding: '10px 16px',
            fontSize: 13.5,
            color: 'var(--text)',
            outline: 'none',
          }}
        />
        <button type="submit" disabled={sending || !draft.trim()} className="btn btn-primary" style={{ width: 42, height: 42, borderRadius: '50%', padding: 0 }}>
          <SendIcon size={16} />
        </button>
      </form>
    </div>
  )
}
