'use client'

import { useEffect, useState, FormEvent } from 'react'
import type { CSSProperties } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { contractsApi, reviewsApi } from '@/lib/api'
import { LoadingState, ErrorState, StatusBadge } from '@/components/dashboard/Shared'
import { ProjectFlagDot } from '@/components/features/FlagDot'
import { PlusIcon, SpinnerIcon, StarIcon } from '@/components/ui/Icons'
import { CONTRACT_STATUS, MILESTONE_STATUS } from '@/lib/constants'
import type { Contract, Milestone } from '@/types'

export default function ContractDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { user } = useAuth()

  const [contract, setContract] = useState<Contract | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const [submitModal, setSubmitModal] = useState<Milestone | null>(null)
  const [addMilestoneOpen, setAddMilestoneOpen] = useState(false)
  const [reviewFormOpen, setReviewFormOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const load = async () => {
    try {
      const data = await contractsApi.getOne(parseInt(id))
      setContract(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load this contract.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  if (loading) return <LoadingState label="Loading contract…" />
  if (error) return <ErrorState message={error} />
  if (!contract) return null

  const isClient = user?.user_id === contract.client_id
  const isFreelancer = user?.user_id === contract.freelancer_id
  const otherPartyId = isClient ? contract.freelancer_id : contract.client_id
  const otherPartyName = isClient ? contract.freelancer?.full_name : contract.client?.full_name
  const statusInfo = CONTRACT_STATUS[contract.status]
  const milestones = [...(contract.milestones ?? [])].sort((a, b) => a.order_no - b.order_no)
  const hasReviewed = contract.reviews?.some((r) => r.reviewer_id === user?.user_id)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 760 }}>
      <button onClick={() => router.back()} style={{ background: 'none', border: 'none', fontSize: 13, color: 'var(--text-secondary)', width: 'fit-content' }}>
        ← Back to contracts
      </button>

      {actionError && <ErrorState message={actionError} />}

      <div className="card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 20, marginBottom: 6 }}>{contract.project?.title}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {contract.project?.flag && <ProjectFlagDot flag={contract.project.flag} />}
              <span style={{ fontSize: 12.5, color: 'var(--text-tertiary)' }}>
                {isClient ? 'Freelancer' : 'Client'}:{' '}
                <Link href={`/dashboard/users/${otherPartyId}`} className="underline-grow" style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {otherPartyName}
                </Link>
              </span>
            </div>
          </div>
          <StatusBadge label={statusInfo.label} color={statusInfo.color} />
        </div>

        <div style={{ display: 'flex', gap: 28, marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>Agreed amount</div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>Rs {contract.agreed_amount.toLocaleString()}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>Start date</div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>{new Date(contract.start_date).toLocaleDateString()}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>End date</div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>{new Date(contract.end_date).toLocaleDateString()}</div>
          </div>
        </div>
      </div>

      {/* Milestones */}
      <div className="card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700 }}>Milestones</h3>
          {isClient && contract.status === 'active' && (
            <button onClick={() => setAddMilestoneOpen(true)} className="btn btn-outline" style={{ padding: '7px 14px', fontSize: 12.5 }}>
              <PlusIcon size={14} /> Add milestone
            </button>
          )}
        </div>

        {milestones.length === 0 ? (
          <p style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>
            {isClient ? 'Break this contract into milestones so payment and progress are tracked in stages.' : 'The client hasn\u2019t added any milestones yet.'}
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {milestones.map((m) => {
              const mInfo = MILESTONE_STATUS[m.status]
              const dotStyle = { '--milestone-color': mInfo.color } as CSSProperties
              return (
                <div key={m.milestone_id} className="milestone-item" style={dotStyle}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 700 }}>{m.title}</div>
                      {m.description && <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 2 }}>{m.description}</div>}
                      <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)', marginTop: 4 }}>
                        Rs {m.amount.toLocaleString()} · due {new Date(m.due_date).toLocaleDateString()}
                      </div>
                    </div>
                    <StatusBadge label={mInfo.label} color={mInfo.color} />
                  </div>

                  <div style={{ marginTop: 10 }}>
                    {isFreelancer && m.status === 'pending' && (
                      <button onClick={() => setSubmitModal(m)} className="btn btn-outline" style={{ padding: '6px 14px', fontSize: 12 }}>
                        Submit milestone
                      </button>
                    )}
                    {isClient && m.status === 'submitted' && (
                      <MilestoneReviewActions
                        busy={busy}
                        onDone={async (approved) => {
                          setBusy(true)
                          try {
                            await contractsApi.updateMilestone(contract.contract_id, m.milestone_id, { status: approved ? 'approved' : 'rejected' })
                            await load()
                          } catch (err) {
                            setActionError(err instanceof Error ? err.message : 'Failed to update milestone.')
                          } finally {
                            setBusy(false)
                          }
                        }}
                      />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Review */}
      {contract.status === 'completed' && !hasReviewed && (
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>Leave a review</h3>
          <p style={{ fontSize: 12.5, color: 'var(--text-tertiary)', marginBottom: 14 }}>
            Rate your experience working with {otherPartyName}.
          </p>
          {reviewFormOpen ? (
            <ReviewForm
              contractId={contract.contract_id}
              revieweeId={otherPartyId}
              onSubmitted={() => { setReviewFormOpen(false); load() }}
            />
          ) : (
            <button onClick={() => setReviewFormOpen(true)} className="btn btn-primary" style={{ padding: '9px 18px' }}>
              Write a review
            </button>
          )}
        </div>
      )}

      {/* Submit milestone modal */}
      {submitModal && (
        <SubmitMilestoneModal
          milestone={submitModal}
          onClose={() => setSubmitModal(null)}
          onSubmitted={async () => { setSubmitModal(null); await load() }}
          contractId={contract.contract_id}
        />
      )}

      {/* Add milestone modal */}
      {addMilestoneOpen && (
        <AddMilestoneModal
          contractId={contract.contract_id}
          onClose={() => setAddMilestoneOpen(false)}
          onAdded={async () => { setAddMilestoneOpen(false); await load() }}
        />
      )}
    </div>
  )
}

// ---------------- Sub-components ----------------

function MilestoneReviewActions({ onDone, busy }: { onDone: (approved: boolean) => void; busy: boolean }) {
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <button onClick={() => onDone(true)} disabled={busy} className="btn btn-primary" style={{ padding: '6px 14px', fontSize: 12 }}>
        Approve
      </button>
      <button onClick={() => onDone(false)} disabled={busy} className="btn btn-outline" style={{ padding: '6px 14px', fontSize: 12 }}>
        Reject
      </button>
    </div>
  )
}

function SubmitMilestoneModal({ milestone, onClose, onSubmitted, contractId }: { milestone: Milestone; onClose: () => void; onSubmitted: () => void; contractId: number }) {
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await contractsApi.updateMilestone(contractId, milestone.milestone_id, { status: 'submitted', notes })
      onSubmitted()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit milestone.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <form onSubmit={handleSubmit} className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>Submit &quot;{milestone.title}&quot;</h3>
        <p style={{ fontSize: 12.5, color: 'var(--text-tertiary)', marginBottom: 18 }}>
          Let the client know what you've delivered.
        </p>
        {error && <div style={{ fontSize: 12.5, color: 'var(--danger)', marginBottom: 12 }}>{error}</div>}
        <div className="field" style={{ marginBottom: 18 }}>
          <label>Notes for the client</label>
          <textarea
            rows={4}
            placeholder="Describe what's done and where to find it..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            required
            style={{ resize: 'vertical', fontFamily: 'inherit' }}
          />
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button type="button" onClick={onClose} className="btn btn-outline" style={{ padding: '9px 18px' }}>Cancel</button>
          <button type="submit" disabled={submitting} className="btn btn-primary" style={{ padding: '9px 18px' }}>
            {submitting ? <SpinnerIcon size={14} /> : 'Submit'}
          </button>
        </div>
      </form>
    </div>
  )
}

function AddMilestoneModal({ contractId, onClose, onAdded }: { contractId: number; onClose: () => void; onAdded: () => void }) {
  const [form, setForm] = useState({ title: '', description: '', amount: '', due_date: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await contractsApi.addMilestones(contractId, [form])
      onAdded()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add milestone.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <form onSubmit={handleSubmit} className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 18 }}>Add a milestone</h3>
        {error && <div style={{ fontSize: 12.5, color: 'var(--danger)', marginBottom: 12 }}>{error}</div>}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="field">
            <label>Title</label>
            <input type="text" placeholder="e.g. Phase 1 — Wireframes" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required />
          </div>
          <div className="field">
            <label>Description (optional)</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} style={{ resize: 'vertical', fontFamily: 'inherit' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="field">
              <label>Amount (Rs)</label>
              <input type="number" min={0} value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} required />
            </div>
            <div className="field">
              <label>Due date</label>
              <input type="date" value={form.due_date} onChange={(e) => setForm((f) => ({ ...f, due_date: e.target.value }))} required />
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
          <button type="button" onClick={onClose} className="btn btn-outline" style={{ padding: '9px 18px' }}>Cancel</button>
          <button type="submit" disabled={submitting} className="btn btn-primary" style={{ padding: '9px 18px' }}>
            {submitting ? <SpinnerIcon size={14} /> : 'Add milestone'}
          </button>
        </div>
      </form>
    </div>
  )
}

function ReviewForm({ contractId, revieweeId, onSubmitted }: { contractId: number; revieweeId: number; onSubmitted: () => void }) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await reviewsApi.submit({ contract_id: contractId, reviewee_id: revieweeId, rating, comment })
      onSubmitted()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit review.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <div style={{ fontSize: 12.5, color: 'var(--danger)', marginBottom: 12 }}>{error}</div>}
      <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            style={{ background: 'none', border: 'none', color: n <= rating ? 'var(--warning)' : 'var(--border-strong)' }}
          >
            <StarIcon size={26} />
          </button>
        ))}
      </div>
      <div className="field" style={{ marginBottom: 14 }}>
        <textarea rows={3} placeholder="How did it go? (optional)" value={comment} onChange={(e) => setComment(e.target.value)} style={{ resize: 'vertical', fontFamily: 'inherit' }} />
      </div>
      <button type="submit" disabled={submitting} className="btn btn-primary" style={{ padding: '9px 18px' }}>
        {submitting ? <SpinnerIcon size={14} /> : 'Submit review'}
      </button>
    </form>
  )
}
