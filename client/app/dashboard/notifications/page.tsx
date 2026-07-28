'use client'

import { useEffect, useState } from 'react'
import { notificationsApi } from '@/lib/api'
import { LoadingState, ErrorState, EmptyState } from '@/components/dashboard/Shared'
import { BellIcon } from '@/components/ui/Icons'
import type { Notification } from '@/types'

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

// Only unread notifications ever show here, newest first. Viewing one
// (or "Clear all") removes it immediately — this is an ephemeral tray,
// not a permanent history log.

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    try {
      const data = await notificationsApi.getAll()
      const latestUnread = data
        .filter((n) => !n.is_read)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      setNotifications(latestUnread)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notifications.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleClearAll = async () => {
    const prev = notifications
    setNotifications([])
    try {
      await notificationsApi.markAllAsRead()
    } catch (err) {
      setNotifications(prev)
      setError(err instanceof Error ? err.message : 'Failed to clear notifications.')
    }
  }

  const handleClick = async (n: Notification) => {
    setNotifications((prev) => prev.filter((x) => x.notification_id !== n.notification_id))
    try {
      await notificationsApi.markAsRead(n.notification_id)
    } catch {
      // already removed from view — not worth reverting for a background failure
    }
  }

  if (loading) return <LoadingState label="Loading notifications…" />
  if (error) return <ErrorState message={error} />

  return (
    <div style={{ maxWidth: 640 }}>
      {notifications.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 14 }}>
          <button onClick={handleClearAll} style={{ background: 'none', border: 'none', fontSize: 12.5, fontWeight: 600, color: 'var(--accent)' }}>
            Clear all
          </button>
        </div>
      )}

      {notifications.length === 0 ? (
        <div className="card" style={{ padding: 20 }}>
          <EmptyState icon={<BellIcon size={30} />} title="You're all caught up" text="New updates about proposals, contracts, and certifications will show up here." />
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          {notifications.map((n) => (
            <div
              key={n.notification_id}
              role="button"
              tabIndex={0}
              onClick={() => handleClick(n)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleClick(n) }}
              className="list-row"
              style={{ width: '100%', textAlign: 'left', cursor: 'pointer', background: 'color-mix(in srgb, var(--accent) 5%, transparent)' }}
            >
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, lineHeight: 1.5 }}>{n.message}</div>
                <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 3 }}>{timeAgo(n.created_at)}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
