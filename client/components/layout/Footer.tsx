import Link from 'next/link'

const LINK_HREFS: Record<string, string> = {
  'Contact Us': '/contact',
}

const COLUMNS = [
  {
    title: 'COMPANY',
    links: ['About Us', 'Our Mission', 'How It Works', 'Contact Us'],
  },
  {
    title: 'RESOURCES',
    links: ['Blog', 'Guidelines', 'FAQ', 'Support'],
  },
  {
    title: 'FOR USERS',
    links: ['For Students', 'For Teachers', 'For Industry', 'Pricing'],
  },
]

export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--border)', background: 'var(--bg-elevated)' }}>
      <div className="container" style={{ padding: '56px 24px 32px' }}>
        <div
          className="footer-grid"
          style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr 1fr 1.2fr', gap: 32 }}
        >
          <div>
            <span className="gradient-text" style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24 }}>
              CFB
            </span>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.04em', color: 'var(--text-secondary)', marginTop: 4, marginBottom: 14 }}>
              CAMPUS FREELANCE BOARD
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--text-tertiary)', maxWidth: 240 }}>
              Connecting students, teachers, and industry to work together on projects that create impact.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.06em', color: 'var(--text-tertiary)', marginBottom: 16 }}>
                {col.title}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                {col.links.map((l) => (
                  <a key={l} href={LINK_HREFS[l] ?? '#'} className="underline-grow" style={{ fontSize: 13.5, color: 'var(--text-secondary)', width: 'fit-content' }}>
                    {l}
                  </a>
                ))}
              </div>
            </div>
          ))}

          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.06em', color: 'var(--text-tertiary)', marginBottom: 16 }}>
              CONTACT US
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13.5, color: 'var(--text-secondary)' }}>
              <a href="mailto:hello@cfboard.edu" className="underline-grow" style={{ width: 'fit-content' }}>hello@cfboard.edu</a>
              <span>+1 (555) 123-4567</span>
              <span>123 University Ave, Education City</span>
            </div>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid var(--border)',
            marginTop: 44,
            paddingTop: 22,
            textAlign: 'center',
            fontSize: 12.5,
            color: 'var(--text-tertiary)',
          }}
        >
          © 2026 Campus Freelance Board. Built for CUST, AI2313 Database Systems.
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .footer-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
    </footer>
  )
}
