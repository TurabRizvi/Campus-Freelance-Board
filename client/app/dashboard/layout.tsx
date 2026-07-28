'use client'

import { ReactNode, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import Sidebar from '@/components/dashboard/Sidebar'
import Topbar from '@/components/dashboard/Topbar'
import { LoadingState } from '@/components/dashboard/Shared'

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Overview',
  '/dashboard/projects': 'Browse Projects',
  '/dashboard/proposals': 'My Proposals',
  '/dashboard/contracts': 'Contracts',
  '/dashboard/messages': 'Messages',
  '/dashboard/people': 'People',
  '/dashboard/people': 'People',
  '/dashboard/certifications': 'Certifications',
  '/dashboard/notifications': 'Notifications',
  '/dashboard/settings': 'Settings',
}

function titleFor(pathname: string) {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname]
  const base = '/' + pathname.split('/').slice(1, 3).join('/')
  return PAGE_TITLES[base] || 'Dashboard'
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const pathname = usePathname()
  const [mounted, setMounted] = useState(false)

  // Avoids a flash of "please log in" before the client has read the
  // stored session on first mount.
  useEffect(() => setMounted(true), [])

  if (!mounted || loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <LoadingState label="Loading your dashboard…" />
      </div>
    )
  }

  if (!user) {
    // proxy.ts already redirects unauthenticated requests server-side;
    // this is just a client-side fallback in case of a stale session.
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <LoadingState label="Redirecting to login…" />
      </div>
    )
  }

  return (
    <div className="dash-shell">
      <Sidebar />
      <div className="dash-main">
        <Topbar title={titleFor(pathname)} />
        <div className="dash-content">{children}</div>
      </div>
    </div>
  )
}
