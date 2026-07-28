import Link from 'next/link'
import type { CSSProperties } from 'react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Reveal from '@/components/ui/Reveal'
import DashboardPreview from '@/components/features/DashboardPreview'
import {
  ArrowRightIcon,
  GraduationCapIcon,
  PresenterIcon,
  BriefcaseIcon,
  UsersIcon,
  BuildingIcon,
  DocumentIcon,
  StarIcon,
  ShieldIcon,
  RocketIcon,
  ChatIcon,
  TrophyIcon,
} from '@/components/ui/Icons'

const STATS = [
  { icon: GraduationCapIcon, color: 'var(--accent-blue)', label: 'Students', value: '10K+', sub: 'Active Students' },
  { icon: PresenterIcon, color: 'var(--accent-orange)', label: 'Teachers', value: '500+', sub: 'Expert Mentors' },
  { icon: BriefcaseIcon, color: 'var(--accent-purple)', label: 'Industry Partners', value: '200+', sub: 'Trusted Companies' },
]

const FEATURES = [
  { icon: UsersIcon, color: 'var(--accent-blue)', title: 'For Students', text: 'Find projects, submit proposals and build your portfolio.' },
  { icon: PresenterIcon, color: 'var(--accent-orange)', title: 'For Teachers', text: 'Post projects, guide students and evaluate submissions.' },
  { icon: BuildingIcon, color: 'var(--accent-purple)', title: 'For Industry', text: 'Post real-world problems, collaborate and find the best talent.' },
  { icon: DocumentIcon, color: 'var(--accent-teal)', title: 'How It Works', text: 'Simple steps to post projects and collaborate seamlessly.' },
  { icon: StarIcon, color: 'var(--accent-pink)', title: 'Why CFB?', text: 'Empowering the campus community through meaningful work.' },
]

const ICON_STRIP = [
  { icon: ShieldIcon, color: 'var(--accent-blue)', title: 'Secure & Trusted', text: 'Verified users and safe collaboration environment.' },
  { icon: RocketIcon, color: 'var(--accent-orange)', title: 'Real Opportunities', text: 'Work on real projects that make an impact.' },
  { icon: ChatIcon, color: 'var(--accent-teal)', title: 'Easy Communication', text: 'Built-in tools to connect, discuss and collaborate.' },
  { icon: TrophyIcon, color: 'var(--accent-pink)', title: 'Grow Together', text: 'Learn, build and grow with your community.' },
]

export default function LandingPage() {
  return (
    <>
      <Navbar />

      {/* ---------------- HERO ---------------- */}
      <section className="hero-section">
        <div className="hero-glow" aria-hidden>
          <span style={{ width: 480, height: 480, left: '58%', top: '-14%', background: 'var(--accent-blue)', animation: 'driftA 16s ease-in-out infinite' }} />
          <span style={{ width: 420, height: 420, left: '78%', top: '20%', background: 'var(--accent-purple)', animation: 'driftB 20s ease-in-out infinite' }} />
          <span style={{ width: 340, height: 340, left: '38%', top: '48%', background: 'var(--accent-teal)', animation: 'driftC 18s ease-in-out infinite', '--glow-opacity': 0.18 } as CSSProperties} />
        </div>
        <div className="hero-dotgrid" aria-hidden />

        <div className="container" style={{ position: 'relative', zIndex: 2, paddingTop: 88, paddingBottom: 70 }}>
          <div className="hero-grid" style={{ display: 'grid', gridTemplateColumns: '1.05fr 0.95fr', gap: 40, alignItems: 'center' }}>
            <div>
              <div className="reveal" style={{ maxWidth: 560 }}>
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
                  Now live for the Fall semester
                </span>

                <h1 style={{ fontSize: 50, marginTop: 22, textTransform: 'uppercase' }}>
                  Connect.
                  <br />
                  Collaborate.
                  <br />
                  <span className="gradient-text">Create Impact.</span>
                </h1>

                <p style={{ marginTop: 20, fontSize: 16, lineHeight: 1.65, color: 'var(--text-secondary)', maxWidth: 460 }}>
                  CFB connects students with teachers and industry to collaborate on real-world
                  projects — certified freelancers, structured contracts, and a reputation system
                  that actually means something.
                </p>

                <div style={{ display: 'flex', gap: 14, marginTop: 30, flexWrap: 'wrap' }}>
                  <Link href="/register" className="btn btn-primary" style={{ padding: '15px 26px' }}>
                    Join the Community <span className="btn-arrow">→</span>
                  </Link>
                  <a href="#how-it-works" className="btn btn-outline" style={{ padding: '15px 26px' }}>
                    <span className="btn-play">▶</span> Learn More
                  </a>
                </div>
              </div>

              <Reveal delay={150}>
                <div style={{ display: 'flex', gap: 16, marginTop: 48, flexWrap: 'wrap' }}>
                  {STATS.map((s) => (
                    <div key={s.label} className="stat-card">
                      <span className="stat-icon" style={{ background: s.color, color: '#fff' }}>
                        <s.icon size={22} />
                      </span>
                      <div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{s.label}</div>
                        <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>{s.value}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{s.sub}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>

            <Reveal delay={200}>
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <DashboardPreview />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------------- FEATURE GRID ---------------- */}
      <section id="features" className="container" style={{ padding: '90px 24px 70px' }}>
        <Reveal>
          <div style={{ textAlign: 'center', maxWidth: 560, margin: '0 auto 44px' }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, letterSpacing: '0.08em', color: 'var(--accent)', textTransform: 'uppercase' }}>
              Built for every role
            </span>
            <h2 style={{ fontSize: 32, marginTop: 12 }}>One platform, every campus role.</h2>
          </div>
        </Reveal>

        <div className="feature-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 70}>
              <div className="feature-card" style={{ '--feature-color': f.color } as CSSProperties}>
                <div className="feature-icon" style={{ '--feature-color': f.color } as CSSProperties}>
                  <f.icon size={24} />
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>{f.title}</h3>
                <p style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-secondary)', marginBottom: 14 }}>{f.text}</p>
                <a href="#" className="underline-grow" style={{ fontSize: 13, fontWeight: 700, color: f.color }}>
                  Learn More →
                </a>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- ICON STRIP ---------------- */}
      <section id="how-it-works" className="container" style={{ padding: '0 24px 90px' }}>
        <Reveal>
          <div className="card" style={{ padding: '34px 36px' }}>
            <div className="icon-strip-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 28 }}>
              {ICON_STRIP.map((item) => (
                <div key={item.title} className="icon-strip-item">
                  <span className="icon-strip-icon" style={{ '--strip-color': item.color } as CSSProperties}>
                    <item.icon size={19} />
                  </span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 3 }}>{item.title}</div>
                    <div style={{ fontSize: 12.5, lineHeight: 1.5, color: 'var(--text-secondary)' }}>{item.text}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section id="contact" className="container" style={{ padding: '0 24px 90px' }}>
        <Reveal>
          <div className="card" style={{ padding: '54px 40px', textAlign: 'center', background: 'var(--surface-2)' }}>
            <h2 style={{ fontSize: 28, maxWidth: 520, margin: '0 auto' }}>Ready to make an impact on campus?</h2>
            <p style={{ marginTop: 12, color: 'var(--text-secondary)', fontSize: 14.5 }}>
              Join CFB today — it takes less than a minute to get started.
            </p>
            <Link href="/register" className="btn btn-primary" style={{ padding: '14px 26px', marginTop: 24 }}>
              Get Started <span className="btn-arrow"><ArrowRightIcon size={15} /></span>
            </Link>
          </div>
        </Reveal>
      </section>

      <Footer />

      <style>{`
        @media (max-width: 900px) {
          .hero-grid { grid-template-columns: 1fr !important; }
          .feature-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .icon-strip-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 560px) {
          .feature-grid { grid-template-columns: 1fr !important; }
          .icon-strip-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </>
  )
}
