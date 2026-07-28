'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { notificationsApi } from '@/lib/api'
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

// Notifications here behave like an ephemeral tray, not a permanent log:
// only unread ones ever show, and viewing one removes it immediately.

export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unread, setUnread] = useState(0)
  const [loading, setLoading] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const router = useRouter()

  const fetchUnread = async () => {
    try {
      const res = await notificationsApi.getUnreadCount()
      setUnread(res.unread)
    } catch {
      // silent — non-critical background poll
    }
  }

  useEffect(() => {
    fetchUnread()
    const interval = setInterval(fetchUnread, 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const toggleOpen = async () => {
    const next = !open
    setOpen(next)
    if (next) {
      setLoading(true)
      try {
        const data = await notificationsApi.getAll()
        const latestUnread = data
          .filter((n) => !n.is_read)
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        setNotifications(latestUnread.slice(0, 8))
      } catch {
        // silent
      } finally {
        setLoading(false)
      }
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllAsRead()
      setNotifications([])
      setUnread(0)
    } catch {
      // silent
    }
  }

  const handleClickNotification = async (n: Notification) => {
    try {
      await notificationsApi.markAsRead(n.notification_id)
    } catch {
      // silent
    }
    // Disappears the moment it's viewed, whether or not the API call
    // above actually finished — the person is already navigating away.
    setNotifications((prev) => prev.filter((x) => x.notification_id !== n.notification_id))
    setUnread((u) => Math.max(0, u - 1))
    setOpen(false)
    router.push('/dashboard/notifications')
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={toggleOpen}
        aria-label="Notifications"
        style={{
          position: 'relative',
          width: 38,
          height: 38,
          borderRadius: '50%',
          border: '1px solid var(--border)',
          background: 'var(--surface)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-secondary)',
        }}
      >
        <BellIcon size={17} />
        {unread > 0 && (
          <span
            style={{
              position: 'absolute',
              top: 6,
              right: 7,
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: 'var(--danger)',
              border: '1.5px solid var(--surface)',
            }}
          />
        )}
      </button>

      {open && (
        <div
          className="card"
          style={{
            position: 'absolute',
            top: 46,
            right: 0,
            width: 340,
            maxHeight: 420,
            overflowY: 'auto',
            background: 'var(--surface)',
            boxShadow: 'var(--shadow)',
            zIndex: 50,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontSize: 13.5, fontWeight: 700 }}>Notifications</span>
            {notifications.length > 0 && (
              <button onClick={handleMarkAllRead} style={{ background: 'none', border: 'none', fontSize: 12, fontWeight: 600, color: 'var(--accent)' }}>
                Clear all
              </button>
            )}
          </div>

          {loading ? (
            <div style={{ padding: 24, textAlign: 'center', fontSize: 13, color: 'var(--text-tertiary)' }}>Loading…</div>
          ) : notifications.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', fontSize: 13, color: 'var(--text-tertiary)' }}>You're all caught up.</div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.notification_id}
                role="button"
                tabIndex={0}
                onClick={() => handleClickNotification(n)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleClickNotification(n) }}
                style={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'left',
                  padding: '12px 16px',
                  borderBottom: '1px solid var(--border)',
                  background: 'color-mix(in srgb, var(--accent) 6%, transparent)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontSize: 12.5, color: 'var(--text)', lineHeight: 1.4 }}>{n.message}</div>
                <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)', marginTop: 4 }}>{timeAgo(n.created_at)}</div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
