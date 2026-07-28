'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  HomeIcon, CompassIcon, ClipboardListIcon, WalletIcon,
  MessageCircleIcon, FileBadgeIcon, SettingsIcon, UsersIcon,
} from '@/components/ui/Icons'

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Overview', icon: HomeIcon, exact: true },
  { href: '/dashboard/projects', label: 'Browse Projects', icon: CompassIcon },
  { href: '/dashboard/proposals', label: 'My Proposals', icon: ClipboardListIcon },
  { href: '/dashboard/contracts', label: 'Contracts', icon: WalletIcon },
  { href: '/dashboard/messages', label: 'Messages', icon: MessageCircleIcon },
  { href: '/dashboard/people', label: 'People', icon: UsersIcon },
  { href: '/dashboard/certifications', label: 'Certifications', icon: FileBadgeIcon },
  { href: '/dashboard/settings', label: 'Settings', icon: SettingsIcon },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="dash-sidebar">
      <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 10px 20px' }}>
        <span className="gradient-text" style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20 }}>
          CFB
        </span>
      </Link>

      {NAV_ITEMS.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href)
        return (
          <Link key={item.href} href={item.href} className={`dash-nav-item${active ? ' active' : ''}`}>
            <item.icon size={18} />
            {item.label}
          </Link>
        )
      })}
    </aside>
  )
}
