'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import ThemeToggle from '@/components/ui/ThemeToggle'
import NotificationBell from './NotificationBell'
import { SettingsIcon, LogOutIcon, ChevronDownIcon } from '@/components/ui/Icons'
import { ROLE_LABEL } from '@/lib/constants'

function initials(name: string) {
  const parts = name.trim().split(' ')
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase()
}

interface TopbarProps {
  title: string
}

export default function Topbar({ title }: TopbarProps) {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <header className="dash-topbar">
      <h1 style={{ fontSize: 17, fontWeight: 700 }}>{title}</h1>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <ThemeToggle />
        <NotificationBell />

        <div ref={ref} style={{ position: 'relative' }}>
          <button
            onClick={() => setOpen((o) => !o)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', padding: '4px 6px', borderRadius: 8 }}
          >
            <span className="avatar" style={{ width: 32, height: 32, fontSize: 12 }}>
              {user ? initials(user.full_name) : '··'}
            </span>
            <ChevronDownIcon size={14} />
          </button>

          {open && (
            <div
              className="card"
              style={{
                position: 'absolute',
                top: 46,
                right: 0,
                width: 220,
                background: 'var(--surface)',
                boxShadow: 'var(--shadow)',
                zIndex: 50,
                overflow: 'hidden',
              }}
            >
              <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>{user?.full_name}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)', marginTop: 2 }}>
                  {user ? ROLE_LABEL[user.role] : ''} · {user?.reg_no}
                </div>
              </div>
              <Link
                href="/dashboard/settings"
                onClick={() => setOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 16px', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}
              >
                <SettingsIcon size={16} /> Settings
              </Link>
              <button
                onClick={logout}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  width: '100%',
                  padding: '11px 16px',
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'var(--danger)',
                  background: 'none',
                  border: 'none',
                  borderTop: '1px solid var(--border)',
                }}
              >
                <LogOutIcon size={16} /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
