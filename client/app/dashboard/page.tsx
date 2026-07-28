'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { projectsApi, proposalsApi, contractsApi, certificationsApi, usersApi, notificationsApi } from '@/lib/api'
import { LoadingState, ErrorState, EmptyState } from '@/components/dashboard/Shared'
import { ProjectFlagDot } from '@/components/features/FlagDot'
import { GraduationCapIcon, WalletIcon, ClipboardListIcon, FileBadgeIcon, ArrowRightIcon, ScaleIcon } from '@/components/ui/Icons'
import type { Project, Proposal, Contract, Certification, Notification, UserProfileDetail } from '@/types'

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function OverviewPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [proposals, setProposals] = useState<Proposal[]>([])
  const [contracts, setContracts] = useState<Contract[]>([])
  const [certifications, setCertifications] = useState<Certification[]>([])
  const [openProjects, setOpenProjects] = useState<Project[]>([])
  const [activity, setActivity] = useState<Notification[]>([])
  const [profile, setProfile] = useState<UserProfileDetail | null>(null)

  useEffect(() => {
    if (!user) return
    let cancelled = false

    async function load() {
      try {
        const [proposalsData, contractsData, certsData, projectsData, notifData, profileData] = await Promise.all([
          proposalsApi.getMine(),
          contractsApi.getMine(),
          certificationsApi.getMine(),
          projectsApi.getAll({ status: 'open' }),
          notificationsApi.getAll(),
          usersApi.getProfile(user!.user_id),
        ])

        if (cancelled) return
        setProposals(proposalsData)
        setContracts(contractsData)
        setCertifications(certsData)
        setOpenProjects(projectsData.slice(0, 5))
        setActivity(notifData.slice(0, 6))
        setProfile(profileData)
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load your dashboard.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [user])

  if (loading) return <LoadingState label="Loading your overview…" />
  if (error) return <ErrorState message={error} />

  const activeContracts = contracts.filter((c) => c.status === 'active').length
  const pendingProposals = proposals.filter((p) => p.status === 'pending').length
  const approvedCerts = certifications.filter((c) => c.status === 'approved').length
  const reputation = profile?.reputation_score

  const stats = [
    { label: 'Active Contracts', value: activeContracts, icon: WalletIcon, color: 'var(--accent-blue)' },
    { label: 'Pending Proposals', value: pendingProposals, icon: ClipboardListIcon, color: 'var(--accent-orange)' },
    { label: 'Reputation', value: reputation ? Math.round(reputation.weighted_score) : '—', icon: ScaleIcon, color: 'var(--accent-purple)' },
    { label: 'Certifications', value: approvedCerts, icon: FileBadgeIcon, color: 'var(--accent-teal)' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
      <div>
        <h2 style={{ fontSize: 20, fontWeight: 700 }}>Welcome back, {user?.full_name.split(' ')[0]}</h2>
        <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 4 }}>
          Here's where things stand on your account.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }} className="stat-grid">
        {stats.map((s) => (
          <div key={s.label} className="stat-card">
            <span className="stat-icon" style={{ background: s.color, color: '#fff' }}>
              <s.icon size={20} />
            </span>
            <div>
              <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{s.label}</div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 18 }} className="overview-grid">
        {/* Open projects for you */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h3 style={{ fontSize: 14.5, fontWeight: 700 }}>Open projects for you</h3>
            <Link href="/dashboard/projects" className="underline-grow" style={{ fontSize: 12.5, color: 'var(--accent)', fontWeight: 600 }}>
              Browse all →
            </Link>
          </div>

          {openProjects.length === 0 ? (
            <EmptyState title="No open projects right now" text="Check back soon, or browse all projects." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {openProjects.map((p) => (
                <Link
                  key={p.project_id}
                  href={`/dashboard/projects/${p.project_id}`}
                  className="list-row"
                  style={{ marginLeft: -20, marginRight: -20, paddingLeft: 20, paddingRight: 20 }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {p.title}
                    </div>
                    <div style={{ marginTop: 4 }}>
                      <ProjectFlagDot flag={p.flag} />
                    </div>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-tertiary)', flexShrink: 0 }}>
                    Rs {p.budget_min.toLocaleString()}–{p.budget_max.toLocaleString()}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent activity */}
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 14.5, fontWeight: 700, marginBottom: 14 }}>Recent activity</h3>
          {activity.length === 0 ? (
            <EmptyState title="Nothing yet" text="Activity will show up here as things happen." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {activity.map((n) => (
                <div key={n.notification_id} style={{ display: 'flex', gap: 10 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: n.is_read ? 'var(--text-tertiary)' : 'var(--accent)', marginTop: 6, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: 12.5, lineHeight: 1.5 }}>{n.message}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2 }}>{timeAgo(n.created_at)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Your profile — bio & portfolio were being fetched but never shown */}
      <div className="card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <h3 style={{ fontSize: 14.5, fontWeight: 700 }}>Your profile</h3>
          <Link href="/dashboard/settings" className="underline-grow" style={{ fontSize: 12.5, color: 'var(--accent)', fontWeight: 600 }}>
            Edit →
          </Link>
        </div>
        {profile?.student_profile?.bio ? (
          <p style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-secondary)' }}>{profile.student_profile.bio}</p>
        ) : (
          <p style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>You haven't added a bio yet — add one in Settings.</p>
        )}
        {profile?.student_profile?.portfolio_link ? (
          <a
            href={profile.student_profile.portfolio_link}
            target="_blank"
            rel="noopener noreferrer"
            className="underline-grow"
            style={{ display: 'inline-block', marginTop: 10, fontSize: 13, fontWeight: 600, color: 'var(--accent)' }}
          >
            View portfolio →
          </a>
        ) : (
          <p style={{ fontSize: 12.5, color: 'var(--text-tertiary)', marginTop: 8 }}>No portfolio link added yet.</p>
        )}
      </div>

      {/* Reputation breakdown */}
      {reputation && (
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 14.5, fontWeight: 700, marginBottom: 16 }}>Reputation breakdown</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }} className="rep-grid">
            <div>
              <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)' }}>Average rating</div>
              <div style={{ fontSize: 18, fontWeight: 700, marginTop: 2 }}>{reputation.avg_rating.toFixed(1)} / 5</div>
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{reputation.total_reviews} review{reputation.total_reviews === 1 ? '' : 's'}</div>
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)' }}>Completed projects</div>
              <div style={{ fontSize: 18, fontWeight: 700, marginTop: 2 }}>{reputation.completed_projects}</div>
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)' }}>Weighted score</div>
              <div style={{ fontSize: 18, fontWeight: 700, marginTop: 2, color: 'var(--accent)' }}>{Math.round(reputation.weighted_score)} / 100</div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 900px) {
          .stat-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .overview-grid { grid-template-columns: 1fr !important; }
          .rep-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
