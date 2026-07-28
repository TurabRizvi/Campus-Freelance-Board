'use client'

import { useEffect, useState, FormEvent } from 'react'
import { certificationsApi } from '@/lib/api'
import { LoadingState, ErrorState, EmptyState, StatusBadge } from '@/components/dashboard/Shared'
import { PlusIcon, UploadIcon, SpinnerIcon, FileBadgeIcon } from '@/components/ui/Icons'
import { CERT_STATUS } from '@/lib/constants'
import type { Certification } from '@/types'

export default function CertificationsPage() {
  const [certs, setCerts] = useState<Certification[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null)

  const handleDelete = async (id: number) => {
    setDeletingId(id)
    try {
      await certificationsApi.remove(id)
      setCerts((prev) => prev.filter((c) => c.cert_id !== id))
      setConfirmDeleteId(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete certification.')
    } finally {
      setDeletingId(null)
    }
  }

  const load = async () => {
    try {
      const data = await certificationsApi.getMine()
      setCerts(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load your certifications.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  if (loading) return <LoadingState label="Loading certifications…" />

  return (
    <div style={{ maxWidth: 720 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <button onClick={() => setUploadOpen(true)} className="btn btn-primary" style={{ padding: '9px 18px' }}>
          <PlusIcon size={15} /> Upload certification
        </button>
      </div>

      {error && <ErrorState message={error} />}

      {certs.length === 0 ? (
        <div className="card" style={{ padding: 20 }}>
          <EmptyState
            icon={<FileBadgeIcon size={32} />}
            title="No certifications yet"
            text="Upload at least one approved certification to unlock certified-only (industry) projects."
            action={<button onClick={() => setUploadOpen(true)} className="btn btn-primary" style={{ padding: '9px 18px' }}>Upload your first one</button>}
          />
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          {certs.map((c) => {
            const info = CERT_STATUS[c.status]
            const canDelete = c.status !== 'approved'
            return (
              <div key={c.cert_id} className="list-row">
                <span style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--surface-2)', color: 'var(--accent-teal)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <FileBadgeIcon size={19} />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700 }}>{c.cert_name}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)', marginTop: 2 }}>
                    {c.issuing_body} · issued {new Date(c.issue_date).toLocaleDateString()}
                    {c.expiry_date && ` · expires ${new Date(c.expiry_date).toLocaleDateString()}`}
                  </div>
                </div>
                <StatusBadge label={info.label} color={info.color} />
                {canDelete && (
                  confirmDeleteId === c.cert_id ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button onClick={() => handleDelete(c.cert_id)} disabled={deletingId === c.cert_id} style={{ background: 'none', border: 'none', fontSize: 11.5, fontWeight: 700, color: 'var(--danger)' }}>
                        Confirm
                      </button>
                      <button onClick={() => setConfirmDeleteId(null)} style={{ background: 'none', border: 'none', fontSize: 11.5, color: 'var(--text-tertiary)' }}>
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => setConfirmDeleteId(c.cert_id)} style={{ background: 'none', border: 'none', fontSize: 11.5, fontWeight: 600, color: 'var(--text-tertiary)' }}>
                      Delete
                    </button>
                  )
                )}
              </div>
            )
          })}
        </div>
      )}

      {uploadOpen && (
        <UploadCertModal
          onClose={() => setUploadOpen(false)}
          onUploaded={async () => { setUploadOpen(false); await load() }}
        />
      )}
    </div>
  )
}

function UploadCertModal({ onClose, onUploaded }: { onClose: () => void; onUploaded: () => void }) {
  const [form, setForm] = useState({ cert_name: '', issuing_body: '', issue_date: '', expiry_date: '' })
  const [file, setFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!file) {
      setError('Please attach the certificate file.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await certificationsApi.upload({ ...form, file })
      onUploaded()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload certification.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <form onSubmit={handleSubmit} className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>Upload a certification</h3>
        <p style={{ fontSize: 12.5, color: 'var(--text-tertiary)', marginBottom: 18 }}>
          An admin will review it before it counts toward your verified status.
        </p>

        {error && <div style={{ fontSize: 12.5, color: 'var(--danger)', marginBottom: 12 }}>{error}</div>}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="field">
            <label>Certification name</label>
            <input type="text" placeholder="e.g. UI/UX Design Fundamentals" value={form.cert_name} onChange={(e) => setForm((f) => ({ ...f, cert_name: e.target.value }))} required />
          </div>
          <div className="field">
            <label>Issuing body</label>
            <input type="text" placeholder="e.g. Coursera, Google" value={form.issuing_body} onChange={(e) => setForm((f) => ({ ...f, issuing_body: e.target.value }))} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="field">
              <label>Issue date</label>
              <input type="date" value={form.issue_date} onChange={(e) => setForm((f) => ({ ...f, issue_date: e.target.value }))} required />
            </div>
            <div className="field">
              <label>Expiry date (optional)</label>
              <input type="date" value={form.expiry_date} onChange={(e) => setForm((f) => ({ ...f, expiry_date: e.target.value }))} />
            </div>
          </div>

          <div className="field">
            <label>Certificate file</label>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                border: '1px dashed var(--border-strong)',
                borderRadius: 8,
                padding: '14px 16px',
                cursor: 'pointer',
                color: 'var(--text-secondary)',
                fontSize: 13,
              }}
            >
              <UploadIcon size={17} />
              {file ? file.name : 'Click to choose a PDF, JPG, or PNG'}
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
          <button type="button" onClick={onClose} className="btn btn-outline" style={{ padding: '9px 18px' }}>Cancel</button>
          <button type="submit" disabled={submitting} className="btn btn-primary" style={{ padding: '9px 18px' }}>
            {submitting ? <><SpinnerIcon size={14} /> Uploading…</> : 'Upload'}
          </button>
        </div>
      </form>
    </div>
  )
}
