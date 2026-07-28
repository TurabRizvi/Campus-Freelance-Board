'use client'

import Link from 'next/link'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { LinkedInIcon, GitHubIcon } from '@/components/ui/Icons'
import { SOCIAL_LINKS } from '@/lib/constants'

const SOCIALS = [
  { label: 'LinkedIn', href: SOCIAL_LINKS.linkedin, Icon: LinkedInIcon },
  { label: 'GitHub', href: SOCIAL_LINKS.github, Icon: GitHubIcon },
]

export default function Navbar() {
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'color-mix(in srgb, var(--bg) 85%, transparent)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div className="container" style={{ height: 74, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="gradient-text" style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 26 }}>
            CFB
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1, fontSize: 10, fontWeight: 700, letterSpacing: '0.04em', color: 'var(--text-secondary)' }}>
            <span>CAMPUS</span>
            <span>FREELANCE BOARD</span>
          </span>
        </Link>

        <nav style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <div className="nav-links" style={{ display: 'flex', gap: 26 }}>
            {[
              { label: 'About Us', href: '#about' },
              { label: 'How It Works', href: '#how-it-works' },
              { label: 'Features', href: '#features' },
              { label: 'Contact', href: '/contact' },
            ].map((item) => (
              <a key={item.label} href={item.href} className="underline-grow" style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)' }}>
                {item.label}
              </a>
            ))}
            <Link href="/login" className="underline-grow" style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)' }}>
              Log in
            </Link>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 9,
                  border: '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-secondary)',
                  transition: 'border-color 0.2s var(--ease), color 0.2s var(--ease), transform 0.2s var(--ease)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--accent)'
                  e.currentTarget.style.color = 'var(--accent)'
                  e.currentTarget.style.transform = 'translateY(-2px)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border)'
                  e.currentTarget.style.color = 'var(--text-secondary)'
                  e.currentTarget.style.transform = 'translateY(0)'
                }}
              >
                <s.Icon size={15} />
              </a>
            ))}
            <ThemeToggle />
            <Link href="/register" className="btn btn-primary" style={{ padding: '10px 20px' }}>
              Get Started <span className="btn-arrow">→</span>
            </Link>
          </div>
        </nav>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .nav-links { display: none !important; }
        }
      `}</style>
    </header>
  )
}
