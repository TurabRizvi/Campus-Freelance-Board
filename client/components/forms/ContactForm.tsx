'use client'

import { useState, FormEvent, ChangeEvent } from 'react'
import { contactApi } from '@/lib/api'
import { ArrowRightIcon, SpinnerIcon } from '@/components/ui/Icons'

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const update = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await contactApi.submit(form)
      setSuccess(true)
      setForm({ name: '', email: '', subject: '', message: '' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="card reveal" style={{ padding: 40, textAlign: 'center' }}>
        <div
          style={{
            width: 56,
            height: 56,
            margin: '0 auto 18px',
            borderRadius: '50%',
            background: 'color-mix(in srgb, var(--success) 14%, transparent)',
            color: 'var(--success)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 24,
          }}
        >
          ✓
        </div>
        <h3 style={{ fontSize: 20, marginBottom: 8 }}>Message sent</h3>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 20 }}>
          Thanks for reaching out — we'll get back to you soon.
        </p>
        <button onClick={() => setSuccess(false)} className="btn btn-outline" style={{ padding: '10px 20px' }}>
          Send another message
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="card" style={{ padding: 34 }}>
      <h2 style={{ fontSize: 22, marginBottom: 6 }}>Send us a message</h2>
      <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginBottom: 24 }}>
        Whether it's feedback, a partnership question, or a bug report — we read everything.
      </p>

      {error && (
        <div
          style={{
            background: 'color-mix(in srgb, var(--danger) 12%, transparent)',
            border: '1px solid var(--danger)',
            color: 'var(--danger)',
            borderRadius: 8,
            padding: '11px 14px',
            fontSize: 13.5,
            marginBottom: 20,
          }}
        >
          {error}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div className="field">
            <label htmlFor="name">Your name</label>
            <input id="name" type="text" placeholder="Jane Doe" value={form.name} onChange={update('name')} required />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" placeholder="you@example.com" value={form.email} onChange={update('email')} required />
          </div>
        </div>

        <div className="field">
          <label htmlFor="subject">Subject</label>
          <input id="subject" type="text" placeholder="What's this about?" value={form.subject} onChange={update('subject')} required />
        </div>

        <div className="field">
          <label htmlFor="message">Message</label>
          <textarea
            id="message"
            placeholder="Tell us more..."
            value={form.message}
            onChange={update('message')}
            required
            rows={6}
            style={{ resize: 'vertical', fontFamily: 'inherit' }}
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '13px 22px', justifyContent: 'center', marginTop: 4 }}>
          {loading ? (
            <>
              <SpinnerIcon size={15} /> Sending…
            </>
          ) : (
            <>
              Send message <span className="btn-arrow"><ArrowRightIcon size={15} /></span>
            </>
          )}
        </button>
      </div>
    </form>
  )
}
