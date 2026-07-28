import type { Metadata } from 'next'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Reveal from '@/components/ui/Reveal'
import ContactForm from '@/components/forms/ContactForm'
import { LinkedInIcon, GitHubIcon, ArrowRightIcon } from '@/components/ui/Icons'
import { SOCIAL_LINKS } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'Contact — Campus Freelance Board',
}

const SOCIAL_BARS = [
  {
    label: 'LinkedIn',
    text: 'Connect on LinkedIn',
    href: SOCIAL_LINKS.linkedin,
    Icon: LinkedInIcon,
    color: 'var(--accent-blue)',
  },
  {
    label: 'GitHub',
    text: 'Follow on GitHub',
    href: SOCIAL_LINKS.github,
    Icon: GitHubIcon,
    color: 'var(--text)',
  },
]

export default function ContactPage() {
  return (
    <>
      <Navbar />

      <section className="hero-section">
        <div className="hero-glow" aria-hidden>
          <span style={{ width: 380, height: 380, left: '65%', top: '-10%', background: 'var(--accent-blue)', animation: 'driftA 16s ease-in-out infinite' }} />
          <span style={{ width: 320, height: 320, left: '85%', top: '30%', background: 'var(--accent-purple)', animation: 'driftB 20s ease-in-out infinite' }} />
        </div>
        <div className="hero-dotgrid" aria-hidden />

        <div className="container" style={{ position: 'relative', zIndex: 2, paddingTop: 80, paddingBottom: 30 }}>
          <div className="reveal" style={{ maxWidth: 600 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 14px',
                borderRadius: 999,
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                fontSize: 12.5,
                fontWeight: 600,
                color: 'var(--text-secondary)',
              }}
            >
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-teal)' }} />
              We usually reply within a day
            </span>

            <h1 style={{ fontSize: 42, marginTop: 20 }}>
              Get in <span className="gradient-text">touch</span>
            </h1>

            <p style={{ marginTop: 16, fontSize: 15.5, lineHeight: 1.6, color: 'var(--text-secondary)', maxWidth: 480 }}>
              Questions, feedback, or a partnership idea — whatever it is, we'd like to hear it.
            </p>
          </div>
        </div>
      </section>

      <section className="container" style={{ padding: '50px 24px 100px' }}>
        <div className="contact-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 28, alignItems: 'start' }}>
          <Reveal>
            <ContactForm />
          </Reveal>

          <Reveal delay={100}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="card" style={{ padding: 24 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>Other ways to reach us</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5, color: 'var(--text-secondary)' }}>
                  <a href="mailto:hello@cfboard.edu" className="underline-grow" style={{ width: 'fit-content' }}>
                    hello@cfboard.edu
                  </a>
                  <span>123 University Ave, Education City</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {SOCIAL_BARS.map((bar) => (
                  <a
                    key={bar.label}
                    href={bar.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card card-hover"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      padding: '16px 18px',
                    }}
                  >
                    <span
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 10,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: bar.color,
                        background: 'color-mix(in srgb, ' + bar.color + ' 14%, transparent)',
                        flexShrink: 0,
                      }}
                    >
                      <bar.Icon size={20} />
                    </span>
                    <span style={{ flex: 1, fontSize: 14, fontWeight: 700 }}>{bar.text}</span>
                    <span className="btn-arrow" style={{ color: 'var(--text-tertiary)' }}>
                      <ArrowRightIcon size={16} />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />

      <style>{`
        @media (max-width: 800px) {
          .contact-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </>
  )
}
