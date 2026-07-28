'use client'

import { useState, FormEvent } from 'react'
import { SpinnerIcon, ArrowRightIcon } from '@/components/ui/Icons'

export interface ProjectFormValues {
  title: string
  description: string
  budget_min: string
  budget_max: string
  deadline: string
}

interface ProjectFormProps {
  initialValues?: Partial<ProjectFormValues>
  submitLabel: string
  onSubmit: (values: ProjectFormValues) => Promise<void>
}

export default function ProjectForm({ initialValues, submitLabel, onSubmit }: ProjectFormProps) {
  const [form, setForm] = useState<ProjectFormValues>({
    title: initialValues?.title ?? '',
    description: initialValues?.description ?? '',
    budget_min: initialValues?.budget_min ?? '',
    budget_max: initialValues?.budget_max ?? '',
    deadline: initialValues?.deadline ?? '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (parseFloat(form.budget_max) < parseFloat(form.budget_min)) {
      setError('Maximum budget must be at least the minimum budget.')
      return
    }
    if (new Date(form.deadline) <= new Date()) {
      setError('Deadline must be in the future.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit(form)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card" style={{ padding: 26 }}>
      {error && (
        <div style={{ background: 'color-mix(in srgb, var(--danger) 12%, transparent)', border: '1px solid var(--danger)', color: 'var(--danger)', borderRadius: 8, padding: '11px 14px', fontSize: 13, marginBottom: 18 }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="field">
          <label>Title</label>
          <input
            type="text"
            placeholder="e.g. Logo redesign for CS Society"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            required
          />
        </div>

        <div className="field">
          <label>Description</label>
          <textarea
            rows={6}
            placeholder="What needs to be done? Be specific about deliverables and expectations..."
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            required
            style={{ resize: 'vertical', fontFamily: 'inherit' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div className="field">
            <label>Minimum budget (Rs)</label>
            <input
              type="number"
              min={0}
              value={form.budget_min}
              onChange={(e) => setForm((f) => ({ ...f, budget_min: e.target.value }))}
              required
            />
          </div>
          <div className="field">
            <label>Maximum budget (Rs)</label>
            <input
              type="number"
              min={0}
              value={form.budget_max}
              onChange={(e) => setForm((f) => ({ ...f, budget_max: e.target.value }))}
              required
            />
          </div>
        </div>

        <div className="field">
          <label>Proposal deadline</label>
          <input
            type="date"
            value={form.deadline}
            onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
            required
          />
        </div>

        <button type="submit" disabled={submitting} className="btn btn-primary" style={{ padding: '13px 22px', justifyContent: 'center', marginTop: 4 }}>
          {submitting ? (<><SpinnerIcon size={15} /> Saving…</>) : (<>{submitLabel} <span className="btn-arrow"><ArrowRightIcon size={15} /></span></>)}
        </button>
      </div>
    </form>
  )
}
