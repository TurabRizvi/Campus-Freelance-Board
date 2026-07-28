import Link from 'next/link'
import type { ReactNode } from 'react'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { SealIcon } from '@/components/ui/Icons'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
      {/* ---- Form side ---- */}
      <div style={{ display: 'flex', flexDirection: 'column', padding: '28px 40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="gradient-text" style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20 }}>
              CFB
            </span>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Campus Freelance Board</span>
          </Link>
          <ThemeToggle />
        </div>

        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 0' }}>
          <div style={{ width: '100%', maxWidth: 420 }} className="reveal">
            {children}
          </div>
        </div>
      </div>

      {/* ---- Decorative side: same gradient-glow treatment as the hero ---- */}
      <div className="auth-panel" style={{ borderLeft: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="hero-glow" aria-hidden>
          <span style={{ width: 420, height: 420, left: '20%', top: '5%', background: 'var(--accent-blue)', animation: 'driftA 16s ease-in-out infinite' }} />
          <span style={{ width: 380, height: 380, left: '55%', top: '55%', background: 'var(--accent-purple)', animation: 'driftB 20s ease-in-out infinite' }} />
        </div>
        <div className="hero-dotgrid" aria-hidden />

        <div
          className="reveal"
          style={{
            position: 'relative',
            zIndex: 2,
            width: 300,
            padding: '36px 30px',
            borderRadius: 18,
            border: '1px solid var(--border-strong)',
            background: 'var(--surface)',
            boxShadow: 'var(--shadow)',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              margin: '0 auto 20px',
              borderRadius: '50%',
              border: '1.5px solid var(--accent)',
              color: 'var(--accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <SealIcon size={26} />
          </div>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: 'var(--text-tertiary)', marginBottom: 8 }}>
            VERIFIED · CUST CAMPUS
          </p>
          <h3 style={{ fontSize: 18, marginBottom: 10 }}>Trust, checked once, kept everywhere.</h3>
          <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--text-secondary)' }}>
            Every account here is reviewed by an admin before it goes live —
            certifications, industry accounts, everything.
          </p>
        </div>
      </div>

      <style>{`
        @media (max-width: 880px) {
          .auth-panel { display: none !important; }
          div[style*="grid-template-columns: 1fr 1fr"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
