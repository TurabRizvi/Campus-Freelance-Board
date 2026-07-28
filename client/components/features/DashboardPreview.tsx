// Fills the empty hero space with an illustrative preview of the actual
// Student dashboard (the next thing we build) rather than an invented
// statistic. All content here is illustrative, not live data.

const NAV = [
  { icon: '◫', label: 'Overview', active: true },
  { icon: '▤', label: 'Browse Projects' },
  { icon: '✎', label: 'My Proposals' },
  { icon: '▣', label: 'Contracts' },
]

const STAT_ROW = [
  { label: 'Active Contracts', value: '3' },
  { label: 'Reputation', value: '87' },
]

const PROJECTS = [
  { color: 'var(--accent-blue)', name: 'Logo redesign — CS Society' },
  { color: 'var(--accent-orange)', name: 'Faculty research data entry' },
  { color: 'var(--accent-purple)', name: 'Landing page — TechNova Ltd' },
]

export default function DashboardPreview() {
  return (
    <div style={{ position: 'relative' }}>
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: 440,
          background: 'var(--surface)',
          boxShadow: 'var(--shadow)',
          overflow: 'hidden',
          transform: 'perspective(1400px) rotateY(-4deg) rotateX(2deg)',
        }}
      >
        {/* topbar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 16px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              className="gradient-text"
              style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14 }}
            >
              CFB
            </span>
            <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>Dashboard</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12 }}>🔔</span>
            <span
              style={{
                width: 20,
                height: 20,
                borderRadius: '50%',
                background: 'var(--gradient-primary)',
                color: '#fff',
                fontSize: 8.5,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              TR
            </span>
          </div>
        </div>

        <div style={{ display: 'flex' }}>
          {/* sidebar */}
          <div
            style={{
              width: 108,
              flexShrink: 0,
              borderRight: '1px solid var(--border)',
              padding: '10px 8px',
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
            }}
          >
            {NAV.map((item) => (
              <div
                key={item.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 8px',
                  borderRadius: 6,
                  fontSize: 9.5,
                  fontWeight: item.active ? 700 : 500,
                  background: item.active ? 'color-mix(in srgb, var(--accent) 14%, transparent)' : 'transparent',
                  color: item.active ? 'var(--accent)' : 'var(--text-tertiary)',
                }}
              >
                <span style={{ fontSize: 10 }}>{item.icon}</span>
                {item.label}
              </div>
            ))}
          </div>

          {/* main */}
          <div style={{ flex: 1, padding: '14px 16px', minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 700 }}>Welcome back, Turab</div>
            <div style={{ fontSize: 9.5, color: 'var(--text-tertiary)', marginTop: 2, marginBottom: 12 }}>
              Here's where things stand.
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 7, marginBottom: 10 }}>
              {STAT_ROW.map((s) => (
                <div
                  key={s.label}
                  style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 7, padding: '7px 9px' }}
                >
                  <div style={{ fontSize: 8, color: 'var(--text-tertiary)' }}>{s.label}</div>
                  <div style={{ fontSize: 13, fontWeight: 700, marginTop: 1 }}>{s.value}</div>
                </div>
              ))}
            </div>

            <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 7, padding: '9px 10px' }}>
              <div style={{ fontSize: 8.5, fontWeight: 700, marginBottom: 6 }}>Open projects for you</div>
              {PROJECTS.map((p) => (
                <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '3px 0' }}>
                  <span style={{ width: 5, height: 5, borderRadius: '50%', background: p.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 8.5, color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {p.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* floating detail badges for depth */}
      <div
        className="card"
        style={{
          position: 'absolute',
          top: -22,
          right: -18,
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: 'var(--surface)',
          boxShadow: 'var(--shadow)',
          animation: 'floatY 5s ease-in-out infinite',
        }}
      >
        <span style={{ color: 'var(--success)', fontSize: 14 }}>✓</span>
        <div>
          <div style={{ fontSize: 10.5, fontWeight: 700 }}>Certification approved</div>
          <div style={{ fontSize: 9, color: 'var(--text-tertiary)' }}>UI/UX Design</div>
        </div>
      </div>

      <div
        className="card"
        style={{
          position: 'absolute',
          bottom: -20,
          left: -24,
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: 'var(--surface)',
          boxShadow: 'var(--shadow)',
          animation: 'floatY 6s ease-in-out infinite reverse',
        }}
      >
        <span style={{ color: 'var(--accent-purple)', fontSize: 14 }}>★</span>
        <div>
          <div style={{ fontSize: 10.5, fontWeight: 700 }}>Reputation score</div>
          <div style={{ fontSize: 9, color: 'var(--text-tertiary)' }}>87 / 100 · weighted</div>
        </div>
      </div>
    </div>
  )
}
