'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { proposalsApi } from '@/lib/api'
import { LoadingState, ErrorState, EmptyState, StatusBadge } from '@/components/dashboard/Shared'
import { ProjectFlagDot } from '@/components/features/FlagDot'
import { PROPOSAL_STATUS } from '@/lib/constants'
import type { Proposal } from '@/types'

export default function MyProposalsPage() {
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [withdrawing, setWithdrawing] = useState<number | null>(null)
  const [confirmId, setConfirmId] = useState<number | null>(null)

  const load = async () => {
    try {
      const data = await proposalsApi.getMine()
      // Withdrawn proposals never show, even ones withdrawn in a past session.
      setProposals(data.filter((p) => p.status !== 'withdrawn'))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load your proposals.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleWithdraw = async (id: number) => {
    setWithdrawing(id)
    try {
      await proposalsApi.withdraw(id)
      // Withdrawn proposals disappear from view entirely rather than
      // sticking around with a "withdrawn" badge.
      setProposals((prev) => prev.filter((p) => p.proposal_id !== id))
      setConfirmId(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to withdraw proposal.')
    } finally {
      setWithdrawing(null)
    }
  }

  if (loading) return <LoadingState label="Loading your proposals…" />
  if (error) return <ErrorState message={error} />

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 800 }}>
      {proposals.length === 0 ? (
        <div className="card" style={{ padding: 20 }}>
          <EmptyState
            title="You haven't proposed on anything yet"
            text="Browse open projects and submit your first proposal."
            action={<Link href="/dashboard/projects" className="btn btn-primary" style={{ padding: '9px 18px' }}>Browse projects</Link>}
          />
        </div>
      ) : (
        proposals.map((p) => {
          const statusInfo = PROPOSAL_STATUS[p.status]
          return (
            <div key={p.proposal_id} className="card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ minWidth: 0 }}>
                  <Link href={`/dashboard/projects/${p.project_id}`} className="underline-grow" style={{ fontSize: 15, fontWeight: 700 }}>
                    {p.project?.title}
                  </Link>
                  <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 10 }}>
                    {p.project?.flag && <ProjectFlagDot flag={p.project.flag} />}
                    <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>posted by {p.project?.poster?.full_name}</span>
                  </div>
                </div>
                <StatusBadge label={statusInfo.label} color={statusInfo.color} />
              </div>

              <div style={{ display: 'flex', gap: 24, marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)' }}>Your bid</div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>Rs {p.proposed_amount.toLocaleString()}</div>
                </div>
                <div>
                  <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)' }}>Timeline</div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{p.estimated_days} days</div>
                </div>
                <div>
                  <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)' }}>Submitted</div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{new Date(p.submitted_at).toLocaleDateString()}</div>
                </div>
              </div>

              {p.status === 'pending' && (
                <div style={{ marginTop: 16 }}>
                  {confirmId === p.proposal_id ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Withdraw this proposal?</span>
                      <button onClick={() => handleWithdraw(p.proposal_id)} disabled={withdrawing === p.proposal_id} className="btn btn-outline" style={{ padding: '6px 14px', fontSize: 12.5 }}>
                        Yes, withdraw
                      </button>
                      <button onClick={() => setConfirmId(null)} style={{ background: 'none', border: 'none', fontSize: 12.5, color: 'var(--text-tertiary)' }}>
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => setConfirmId(p.proposal_id)} style={{ background: 'none', border: 'none', fontSize: 12.5, fontWeight: 600, color: 'var(--danger)' }}>
                      Withdraw proposal
                    </button>
                  )}
                </div>
              )}
            </div>
          )
        })
      )}
    </div>
  )
}
