'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { usersApi, reviewsApi } from '@/lib/api'
import { LoadingState, ErrorState } from '@/components/dashboard/Shared'
import { MessageCircleIcon, FileBadgeIcon, StarIcon } from '@/components/ui/Icons'
import { ROLE_LABEL } from '@/lib/constants'
import type { UserProfileDetail, Review } from '@/types'

function initials(name: string) {
  const parts = name.trim().split(' ')
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase()
}

export default function UserProfilePage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { user: currentUser } = useAuth()

  const [profile, setProfile] = useState<UserProfileDetail | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const userId = parseInt(id)

    async function load() {
      try {
        const [profileData, reviewsData] = await Promise.all([
          usersApi.getProfile(userId),
          reviewsApi.getForUser(userId).catch(() => []),
        ])
        if (!cancelled) {
          setProfile(profileData)
          setReviews(reviewsData)
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load this profile.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [id])

  if (loading) return <LoadingState label="Loading profile…" />
  if (error) return <ErrorState message={error} />
  if (!profile) return null

  const isOwnProfile = currentUser?.user_id === profile.user_id
  const rep = profile.reputation_score
  const approvedCerts = profile.certifications?.filter((c) => c.status === 'approved') ?? []

  return (
    <div style={{ maxWidth: 700, display: 'flex', flexDirection: 'column', gap: 18 }}>
      <button onClick={() => router.back()} style={{ background: 'none', border: 'none', fontSize: 13, color: 'var(--text-secondary)', width: 'fit-content' }}>
        ← Back
      </button>

      <div className="card" style={{ padding: 26 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span className="avatar" style={{ width: 60, height: 60, fontSize: 20 }}>{initials(profile.full_name)}</span>
            <div>
              <h1 style={{ fontSize: 20 }}>{profile.full_name}</h1>
              <div style={{ fontSize: 12.5, color: 'var(--text-tertiary)', marginTop: 3 }}>
                {ROLE_LABEL[profile.role]} · {profile.reg_no}
              </div>
              {profile.student_profile?.department && (
                <div style={{ fontSize: 12.5, color: 'var(--text-tertiary)', marginTop: 2 }}>
                  {profile.student_profile.department}
                  {profile.student_profile.semester ? ` · Semester ${profile.student_profile.semester}` : ''}
                </div>
              )}
            </div>
          </div>

          {!isOwnProfile && (
            <Link href={`/dashboard/messages/${profile.user_id}`} className="btn btn-primary" style={{ padding: '9px 18px' }}>
              <MessageCircleIcon size={15} /> Message
            </Link>
          )}
        </div>

        {profile.student_profile?.bio && (
          <p style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-secondary)', marginTop: 18, paddingTop: 18, borderTop: '1px solid var(--border)' }}>
            {profile.student_profile.bio}
          </p>
        )}

        {profile.student_profile?.portfolio_link && (
          <a
            href={profile.student_profile.portfolio_link}
            target="_blank"
            rel="noopener noreferrer"
            className="underline-grow"
            style={{ display: 'inline-block', marginTop: 12, fontSize: 13, fontWeight: 600, color: 'var(--accent)' }}
          >
            View portfolio →
          </a>
        )}
      </div>

      {rep && (
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ fontSize: 14.5, fontWeight: 700, marginBottom: 16 }}>Reputation</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            <div>
              <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)' }}>Average rating</div>
              <div style={{ fontSize: 18, fontWeight: 700, marginTop: 2 }}>{rep.avg_rating.toFixed(1)} / 5</div>
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)' }}>Completed projects</div>
              <div style={{ fontSize: 18, fontWeight: 700, marginTop: 2 }}>{rep.completed_projects}</div>
            </div>
            <div>
              <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)' }}>Weighted score</div>
              <div style={{ fontSize: 18, fontWeight: 700, marginTop: 2, color: 'var(--accent)' }}>{Math.round(rep.weighted_score)} / 100</div>
            </div>
          </div>
        </div>
      )}

      {approvedCerts.length > 0 && (
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ fontSize: 14.5, fontWeight: 700, marginBottom: 14 }}>Certifications</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {approvedCerts.map((c) => (
              <div key={c.cert_id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <FileBadgeIcon size={16} />
                <span style={{ fontSize: 13, fontWeight: 600 }}>{c.cert_name}</span>
                <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>· {c.issuing_body}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {reviews.length > 0 && (
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ fontSize: 14.5, fontWeight: 700, marginBottom: 14 }}>Reviews</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {reviews.map((r) => (
              <div key={r.review_id} style={{ paddingBottom: 14, borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span style={{ display: 'flex', gap: 1, color: 'var(--warning)' }}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <StarIcon key={i} size={13} />
                    )).slice(0, r.rating)}
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{r.rating}/5 by {r.reviewer?.full_name}</span>
                </div>
                {r.comment && <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{r.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
