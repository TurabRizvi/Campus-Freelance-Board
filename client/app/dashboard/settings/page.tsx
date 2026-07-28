'use client'

import { useEffect, useState, FormEvent } from 'react'
import { useAuth } from '@/context/AuthContext'
import { usersApi } from '@/lib/api'
import { LoadingState, ErrorState } from '@/components/dashboard/Shared'
import { SpinnerIcon } from '@/components/ui/Icons'
import { ROLE_LABEL } from '@/lib/constants'
import type { UserProfileDetail } from '@/types'

export default function SettingsPage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<UserProfileDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const [form, setForm] = useState({ full_name: '', bio: '', portfolio_link: '', department: '', semester: '' })

  useEffect(() => {
    if (!user) return
    usersApi.getProfile(user.user_id)
      .then((data) => {
        setProfile(data)
        setForm({
          full_name: data.full_name ?? '',
          bio: data.student_profile?.bio ?? '',
          portfolio_link: data.student_profile?.portfolio_link ?? '',
          department: data.student_profile?.department ?? '',
          semester: data.student_profile?.semester?.toString() ?? '',
        })
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load your profile.'))
      .finally(() => setLoading(false))
  }, [user])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!user) return
    setSaving(true)
    setSaved(false)
    setError(null)
    try {
      await usersApi.updateProfile(user.user_id, form)
      setSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save changes.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingState label="Loading settings…" />

  return (
    <div style={{ maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="card" style={{ padding: 24 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Account</h3>
        <p style={{ fontSize: 12.5, color: 'var(--text-tertiary)', marginBottom: 16 }}>These can't be changed here.</p>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>Registration number</div>
            <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 2 }}>{profile?.reg_no}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>Email</div>
            <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 2 }}>{profile?.email}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>Role</div>
            <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 2 }}>{profile ? ROLE_LABEL[profile.role] : ''}</div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card" style={{ padding: 24 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 18 }}>Profile</h3>

        {error && <div style={{ marginBottom: 14 }}><ErrorState message={error} /></div>}
        {saved && (
          <div style={{ background: 'color-mix(in srgb, var(--success) 12%, transparent)', border: '1px solid var(--success)', color: 'var(--success)', borderRadius: 8, padding: '10px 14px', fontSize: 13, marginBottom: 14 }}>
            Changes saved.
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="field">
            <label>Full name</label>
            <input type="text" value={form.full_name} onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))} required />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="field">
              <label>Department</label>
              <input type="text" value={form.department} onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))} />
            </div>
            <div className="field">
              <label>Semester</label>
              <input type="number" min={1} max={12} value={form.semester} onChange={(e) => setForm((f) => ({ ...f, semester: e.target.value }))} />
            </div>
          </div>

          <div className="field">
            <label>Portfolio link</label>
            <input type="text" placeholder="https://..." value={form.portfolio_link} onChange={(e) => setForm((f) => ({ ...f, portfolio_link: e.target.value }))} />
          </div>

          <div className="field">
            <label>Bio</label>
            <textarea rows={4} placeholder="A short intro other users will see..." value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))} style={{ resize: 'vertical', fontFamily: 'inherit' }} />
          </div>

          <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '11px 22px', width: 'fit-content' }}>
            {saving ? <><SpinnerIcon size={14} /> Saving…</> : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
