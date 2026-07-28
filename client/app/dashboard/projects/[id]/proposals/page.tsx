'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { proposalsApi } from '@/lib/api'
import { LoadingState, ErrorState, EmptyState, StatusBadge } from '@/components/dashboard/Shared'
import { PROPOSAL_STATUS } from '@/lib/constants'
import type { Proposal } from '@/types'

export default function ProjectProposalsPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const [proposals, setProposals] = useState<Proposal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actingOn, setActingOn] = useState<number | null>(null)
  const [confirmAccept, setConfirmAccept] = useState<Proposal | null>(null)

  const load = async () => {
    try {
      const data = await proposalsApi.getForProject(parseInt(id))
      setProposals(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load proposals.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  const handleAccept = async (proposal: Proposal) => {
    setActingOn(proposal.proposal_id)
    try {
      await proposalsApi.accept(proposal.proposal_id)
      setConfirmAccept(null)
      router.push('/dashboard/contracts')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to accept proposal.')
      setActingOn(null)
    }
  }

  const handleReject = async (proposalId: number) => {
    setActingOn(proposalId)
    try {
      await proposalsApi.reject(proposalId)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reject proposal.')
    } finally {
      setActingOn(null)
    }
  }

  if (loading) return <LoadingState label="Loading proposals…" />

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 800 }}>
      <button onClick={() => router.back()} style={{ background: 'none', border: 'none', fontSize: 13, color: 'var(--text-secondary)', width: 'fit-content' }}>
        ← Back to project
      </button>

      {error && <ErrorState message={error} />}

      {proposals.length === 0 ? (
        <div className="card" style={{ padding: 20 }}>
          <EmptyState title="No proposals yet" text="Check back once freelancers start applying." />
        </div>
      ) : (
        proposals.map((p) => {
          const statusInfo = PROPOSAL_STATUS[p.status]
          return (
            <div key={p.proposal_id} className="card" style={{ padding: 22 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <Link href={`/dashboard/users/${p.freelancer_id}`} className="underline-grow" style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>
                    {p.freelancer?.full_name}
                  </Link>
                  <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 2 }}>
                    {p.freelancer?.reg_no} · Reputation {p.freelancer?.reputation_score ?? '—'}
                  </div>
                </div>
                <StatusBadge label={statusInfo.label} color={statusInfo.color} />
              </div>

              <p style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-secondary)', marginTop: 14 }}>{p.cover_letter}</p>

              {p.freelancer?.freelancer_skills && p.freelancer.freelancer_skills.length > 0 && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                  {p.freelancer.freelancer_skills.map((fs, i) => (
                    <span key={i} style={{ fontSize: 11, padding: '3px 9px', borderRadius: 999, background: 'var(--surface-2)', color: 'var(--text-secondary)' }}>
                      {fs.skill.name}
                    </span>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', gap: 24, marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)' }}>Bid</div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>Rs {p.proposed_amount.toLocaleString()}</div>
                </div>
                <div>
                  <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)' }}>Timeline</div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{p.estimated_days} days</div>
                </div>
              </div>

              {p.status === 'pending' && (
                <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
                  <button
                    onClick={() => setConfirmAccept(p)}
                    disabled={actingOn === p.proposal_id}
                    className="btn btn-primary"
                    style={{ padding: '9px 18px' }}
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => handleReject(p.proposal_id)}
                    disabled={actingOn === p.proposal_id}
                    className="btn btn-outline"
                    style={{ padding: '9px 18px' }}
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          )
        })
      )}

      {confirmAccept && (
        <div className="modal-overlay" onClick={() => setConfirmAccept(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 10 }}>Accept this proposal?</h3>
            <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 20 }}>
              This will create a contract with <strong>{confirmAccept.freelancer?.full_name}</strong> and automatically
              reject every other pending proposal on this project. This can't be undone.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setConfirmAccept(null)} className="btn btn-outline" style={{ padding: '9px 18px' }}>
                Cancel
              </button>
              <button onClick={() => handleAccept(confirmAccept)} disabled={actingOn === confirmAccept.proposal_id} className="btn btn-primary" style={{ padding: '9px 18px' }}>
                Yes, accept
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
