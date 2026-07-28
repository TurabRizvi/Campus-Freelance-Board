'use client'

import { useEffect, useState, FormEvent } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { projectsApi, proposalsApi, certificationsApi } from '@/lib/api'
import { LoadingState, ErrorState } from '@/components/dashboard/Shared'
import { StatusBadge } from '@/components/dashboard/Shared'
import { ProjectFlagDot } from '@/components/features/FlagDot'
import { ClockIcon, ShieldIcon, ArrowRightIcon, SpinnerIcon } from '@/components/ui/Icons'
import { PROJECT_STATUS, PROPOSAL_STATUS } from '@/lib/constants'
import type { Project, Proposal } from '@/types'

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { user } = useAuth()

  const [project, setProject] = useState<Project | null>(null)
  const [myProposal, setMyProposal] = useState<Proposal | null>(null)
  const [isCertified, setIsCertified] = useState<boolean | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({ cover_letter: '', proposed_amount: '', estimated_days: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const [confirmDelete, setConfirmDelete] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [ownerActionBusy, setOwnerActionBusy] = useState(false)
  const [ownerActionError, setOwnerActionError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const projectData = await projectsApi.getOne(parseInt(id))
        if (cancelled) return
        setProject(projectData)

        const [proposalsData, certsData] = await Promise.all([
          proposalsApi.getMine(),
          projectData.visibility === 'restricted' ? certificationsApi.getMine() : Promise.resolve([]),
        ])
        if (cancelled) return

        const existing = proposalsData.find((p) => p.project_id === parseInt(id))
        setMyProposal(existing ?? null)

        if (projectData.visibility === 'restricted') {
          setIsCertified(certsData.some((c) => c.status === 'approved'))
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load this project.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [id])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitError(null)
    setSubmitting(true)
    try {
      await proposalsApi.submit({
        project_id: parseInt(id),
        cover_letter: form.cover_letter,
        proposed_amount: form.proposed_amount,
        estimated_days: form.estimated_days,
      })
      setSubmitted(true)
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to submit proposal.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    setOwnerActionBusy(true)
    setOwnerActionError(null)
    try {
      await projectsApi.remove(parseInt(id))
      router.push('/dashboard/projects')
    } catch (err) {
      setOwnerActionError(err instanceof Error ? err.message : 'Failed to delete project.')
      setOwnerActionBusy(false)
      setConfirmDelete(false)
    }
  }

  const handleCancel = async () => {
    setOwnerActionBusy(true)
    setOwnerActionError(null)
    try {
      const res = await projectsApi.update(parseInt(id), { status: 'cancelled' })
      setProject(res.project)
      setConfirmCancel(false)
    } catch (err) {
      setOwnerActionError(err instanceof Error ? err.message : 'Failed to cancel project.')
    } finally {
      setOwnerActionBusy(false)
    }
  }

  if (loading) return <LoadingState label="Loading project…" />
  if (error) return <ErrorState message={error} />
  if (!project) return null

  const isOwner = user?.user_id === project.posted_by
  const statusInfo = PROJECT_STATUS[project.status]
  const canPropose = !isOwner && project.status === 'open' && !myProposal && !submitted

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 760 }}>
      <button onClick={() => router.back()} style={{ background: 'none', border: 'none', fontSize: 13, color: 'var(--text-secondary)', width: 'fit-content' }}>
        ← Back
      </button>

      <div className="card" style={{ padding: 26 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ProjectFlagDot flag={project.flag} />
            {statusInfo && <StatusBadge label={statusInfo.label} color={statusInfo.color} />}
          </div>
          {project.visibility === 'restricted' && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, color: 'var(--accent-purple)', fontWeight: 700 }}>
              <ShieldIcon size={14} /> Certified freelancers only
            </span>
          )}
        </div>

        <h1 style={{ fontSize: 24, marginBottom: 10 }}>{project.title}</h1>
        <p style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>{project.description}</p>

        {project.skills && project.skills.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 16 }}>
            {project.skills.map((s) => (
              <span key={s.skill.skill_id} style={{ fontSize: 12, padding: '4px 10px', borderRadius: 999, background: 'var(--surface-2)', color: 'var(--text-secondary)' }}>
                {s.skill.name}
              </span>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', gap: 28, marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>Budget</div>
            <div style={{ fontSize: 15, fontWeight: 700, marginTop: 2 }}>Rs {project.budget_min.toLocaleString()} – {project.budget_max.toLocaleString()}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>Deadline</div>
            <div style={{ fontSize: 15, fontWeight: 700, marginTop: 2, display: 'flex', alignItems: 'center', gap: 5 }}>
              <ClockIcon size={14} /> {new Date(project.deadline).toLocaleDateString()}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>Posted by</div>
            <Link href={`/dashboard/users/${project.posted_by}`} className="underline-grow" style={{ fontSize: 15, fontWeight: 700, marginTop: 2, color: 'var(--text)' }}>
              {project.poster?.full_name}
            </Link>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>Proposals</div>
            <div style={{ fontSize: 15, fontWeight: 700, marginTop: 2 }}>{project._count?.proposals ?? 0}</div>
          </div>
        </div>
      </div>

      {isOwner && (
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>This is your project</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-tertiary)', marginTop: 2 }}>Review proposals and accept a freelancer.</div>
            </div>
            <Link href={`/dashboard/projects/${id}/proposals`} className="btn btn-primary" style={{ padding: '10px 18px' }}>
              View proposals <span className="btn-arrow"><ArrowRightIcon size={14} /></span>
            </Link>
          </div>

          {ownerActionError && (
            <div style={{ marginTop: 14 }}>
              <ErrorState message={ownerActionError} />
            </div>
          )}

          {project.status === 'open' && (
            <div style={{ display: 'flex', gap: 18, marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
              <Link href={`/dashboard/projects/${id}/edit`} style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--accent)' }} className="underline-grow">
                Edit project
              </Link>
              <button onClick={() => setConfirmCancel(true)} style={{ background: 'none', border: 'none', fontSize: 12.5, fontWeight: 600, color: 'var(--warning)' }}>
                Cancel project
              </button>
              {(project._count?.proposals ?? 0) === 0 && (
                <button onClick={() => setConfirmDelete(true)} style={{ background: 'none', border: 'none', fontSize: 12.5, fontWeight: 600, color: 'var(--danger)' }}>
                  Delete project
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {!isOwner && myProposal && (
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <span style={{ fontSize: 14, fontWeight: 700 }}>You already proposed on this project</span>
            <StatusBadge label={PROPOSAL_STATUS[myProposal.status].label} color={PROPOSAL_STATUS[myProposal.status].color} />
          </div>
          <p style={{ fontSize: 12.5, color: 'var(--text-tertiary)' }}>
            Bid: Rs {myProposal.proposed_amount.toLocaleString()} · {myProposal.estimated_days} days
          </p>
        </div>
      )}

      {!isOwner && submitted && (
        <div className="card" style={{ padding: 20, textAlign: 'center' }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--success)' }}>✓ Proposal submitted</div>
          <p style={{ fontSize: 12.5, color: 'var(--text-tertiary)', marginTop: 4 }}>
            You'll be notified if it's accepted. <Link href="/dashboard/proposals" className="underline-grow" style={{ color: 'var(--accent)' }}>View my proposals →</Link>
          </p>
        </div>
      )}

      {canPropose && project.visibility === 'restricted' && isCertified === false && (
        <div className="card" style={{ padding: 20, borderColor: 'var(--warning)' }}>
          <div style={{ fontSize: 14, fontWeight: 700 }}>Certified freelancers only</div>
          <p style={{ fontSize: 12.5, color: 'var(--text-tertiary)', marginTop: 4 }}>
            This project needs at least one approved certification before you can propose.{' '}
            <Link href="/dashboard/certifications" className="underline-grow" style={{ color: 'var(--accent)' }}>Upload one →</Link>
          </p>
        </div>
      )}

      {canPropose && (project.visibility !== 'restricted' || isCertified) && (
        <form onSubmit={handleSubmit} className="card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 18 }}>Submit a proposal</h3>

          {submitError && (
            <div style={{ background: 'color-mix(in srgb, var(--danger) 12%, transparent)', border: '1px solid var(--danger)', color: 'var(--danger)', borderRadius: 8, padding: '11px 14px', fontSize: 13, marginBottom: 18 }}>
              {submitError}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="field">
              <label>Cover letter</label>
              <textarea
                rows={5}
                placeholder="Explain why you're a good fit for this project..."
                value={form.cover_letter}
                onChange={(e) => setForm((f) => ({ ...f, cover_letter: e.target.value }))}
                required
                style={{ resize: 'vertical', fontFamily: 'inherit' }}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="field">
                <label>Your bid (Rs)</label>
                <input
                  type="number"
                  min={0}
                  placeholder="e.g. 15000"
                  value={form.proposed_amount}
                  onChange={(e) => setForm((f) => ({ ...f, proposed_amount: e.target.value }))}
                  required
                />
              </div>
              <div className="field">
                <label>Estimated days</label>
                <input
                  type="number"
                  min={1}
                  placeholder="e.g. 10"
                  value={form.estimated_days}
                  onChange={(e) => setForm((f) => ({ ...f, estimated_days: e.target.value }))}
                  required
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ padding: '13px 22px', justifyContent: 'center' }}>
              {submitting ? (<><SpinnerIcon size={15} /> Submitting…</>) : (<>Submit proposal <span className="btn-arrow"><ArrowRightIcon size={15} /></span></>)}
            </button>
          </div>
        </form>
      )}
      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 10 }}>Delete this project?</h3>
            <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 20 }}>
              This can't be undone. Since it has no proposals yet, it's safe to remove completely.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setConfirmDelete(false)} className="btn btn-outline" style={{ padding: '9px 18px' }}>Cancel</button>
              <button onClick={handleDelete} disabled={ownerActionBusy} className="btn btn-primary" style={{ padding: '9px 18px', background: 'var(--danger)' }}>
                {ownerActionBusy ? <SpinnerIcon size={14} /> : 'Yes, delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmCancel && (
        <div className="modal-overlay" onClick={() => setConfirmCancel(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 10 }}>Cancel this project?</h3>
            <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 20 }}>
              It'll be marked cancelled and removed from Browse Projects, but proposals already submitted will stay on record.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setConfirmCancel(false)} className="btn btn-outline" style={{ padding: '9px 18px' }}>Never mind</button>
              <button onClick={handleCancel} disabled={ownerActionBusy} className="btn btn-primary" style={{ padding: '9px 18px' }}>
                {ownerActionBusy ? <SpinnerIcon size={14} /> : 'Yes, cancel it'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
