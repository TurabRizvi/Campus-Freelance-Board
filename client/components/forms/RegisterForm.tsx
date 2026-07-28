'use client'

import { useState, FormEvent, ChangeEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { ArrowRightIcon, SpinnerIcon, EyeIcon } from '@/components/ui/Icons'
import { ROLE_FLAG_COLOR, ROLE_LABEL } from '@/lib/constants'
import type { Role, RegisterPayload } from '@/types'

const ROLES: Role[] = ['student', 'teacher', 'industry']

export default function RegisterForm() {
  const { register } = useAuth()
  const router = useRouter()

  const [role, setRole] = useState<Role>('student')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<{ reg_no: string } | null>(null)

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
    reg_no: '',
    department: '',
    semester: '',
    designation: '',
    company_name: '',
    company_email: '',
    industry_type: '',
    company_website: '',
    company_address: '',
  })

  const update = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (form.password !== form.confirm_password) {
      setError('Passwords do not match.')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    const payload: RegisterPayload = {
      role,
      full_name: form.full_name,
      email: role === 'industry' ? form.company_email : form.email,
      password: form.password,
      ...(role === 'student' && {
        reg_no: form.reg_no,
        department: form.department,
        semester: form.semester,
      }),
      ...(role === 'teacher' && {
        reg_no: form.reg_no,
        department: form.department,
        designation: form.designation,
      }),
      ...(role === 'industry' && {
        company_name: form.company_name,
        company_email: form.company_email,
        industry_type: form.industry_type,
        company_website: form.company_website,
        company_address: form.company_address,
      }),
    }

    setLoading(true)
    try {
      const res = await register(payload)
      setSuccess(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="reveal" style={{ textAlign: 'center' }}>
        <div
          className="stamp"
          style={{
            width: 60,
            height: 60,
            margin: '0 auto 22px',
            borderRadius: '50%',
            background: 'var(--surface-2)',
            border: '1.5px solid var(--success)',
            color: 'var(--success)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 26,
          }}
        >
          ✓
        </div>
        <h1 style={{ fontSize: 26, marginBottom: 10 }}>Registration submitted</h1>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 8 }}>
          Your account is pending admin verification.
        </p>
        <p style={{ fontSize: 13, fontFamily: 'monospace', color: 'var(--accent)', marginBottom: 26 }}>
          Registration number: {success.reg_no}
        </p>
        <p style={{ fontSize: 13, color: 'var(--text-tertiary)', marginBottom: 24 }}>
          Keep this number — you'll need it to log in once your account is approved.
        </p>
        <button onClick={() => router.push('/login')} className="btn btn-primary" style={{ padding: '12px 22px' }}>
          Go to login <span className="btn-arrow"><ArrowRightIcon size={15} /></span>
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>
        <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--accent)' }} />
        CREATE ACCOUNT
      </span>
      <h1 style={{ fontSize: 28, marginTop: 14, marginBottom: 22 }}>Join the board</h1>

      {/* Role selector */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 8,
          padding: 5,
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          marginBottom: 24,
        }}
      >
        {ROLES.map((r) => {
          const active = role === r
          return (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              style={{
                padding: '10px 6px',
                borderRadius: 7,
                border: 'none',
                fontSize: 12.5,
                fontWeight: 600,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                background: active ? 'var(--surface)' : 'transparent',
                color: active ? 'var(--text)' : 'var(--text-tertiary)',
                boxShadow: active ? '0 2px 10px rgba(0,0,0,0.12)' : 'none',
                transition: 'all 0.25s var(--ease)',
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: ROLE_FLAG_COLOR[r],
                  opacity: active ? 1 : 0.5,
                  transition: 'opacity 0.25s var(--ease)',
                }}
              />
              {ROLE_LABEL[r]}
            </button>
          )
        })}
      </div>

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
        <div className="field">
          <label>Full name</label>
          <input type="text" placeholder="Your full name" value={form.full_name} onChange={update('full_name')} required />
        </div>

        {role !== 'industry' && (
          <>
            <div className="field">
              <label>Registration number</label>
              <input type="text" placeholder="e.g. BAI251085" value={form.reg_no} onChange={update('reg_no')} required />
            </div>
            <div className="field">
              <label>University email</label>
              <input type="email" placeholder="you@cust.edu.pk" value={form.email} onChange={update('email')} required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: role === 'student' ? '1fr 1fr' : '1fr', gap: 14 }}>
              <div className="field">
                <label>Department</label>
                <input type="text" placeholder="e.g. Computer Science" value={form.department} onChange={update('department')} required />
              </div>
              {role === 'student' && (
                <div className="field">
                  <label>Semester</label>
                  <input type="number" min={1} max={12} placeholder="e.g. 6" value={form.semester} onChange={update('semester')} required />
                </div>
              )}
              {role === 'teacher' && (
                <div className="field">
                  <label>Designation</label>
                  <input type="text" placeholder="e.g. Assistant Professor" value={form.designation} onChange={update('designation')} required />
                </div>
              )}
            </div>
          </>
        )}

        {role === 'industry' && (
          <>
            <div className="field">
              <label>Company name</label>
              <input type="text" placeholder="e.g. TechNova Pvt Ltd" value={form.company_name} onChange={update('company_name')} required />
            </div>
            <div className="field">
              <label>Company email</label>
              <input type="email" placeholder="contact@company.com" value={form.company_email} onChange={update('company_email')} required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="field">
                <label>Industry type</label>
                <input type="text" placeholder="e.g. Software" value={form.industry_type} onChange={update('industry_type')} required />
              </div>
              <div className="field">
                <label>Website (optional)</label>
                <input type="text" placeholder="company.com" value={form.company_website} onChange={update('company_website')} />
              </div>
            </div>
            <div className="field">
              <label>Company address</label>
              <input type="text" placeholder="Street, city" value={form.company_address} onChange={update('company_address')} required />
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--text-tertiary)', marginTop: -6 }}>
              Your registration number (IND-XXXX) is generated automatically once an admin approves your account.
            </p>
          </>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div className="field">
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password}
                onChange={update('password')}
                required
                style={{ paddingRight: 40 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password visibility"
                style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-tertiary)', display: 'flex' }}
              >
                <EyeIcon size={16} off={showPassword} />
              </button>
            </div>
          </div>
          <div className="field">
            <label>Confirm password</label>
            <input type={showPassword ? 'text' : 'password'} placeholder="••••••••" value={form.confirm_password} onChange={update('confirm_password')} required />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: 8, padding: '13px 22px', justifyContent: 'center' }}>
          {loading ? (
            <>
              <SpinnerIcon size={15} /> Creating account…
            </>
          ) : (
            <>
              Create account <span className="btn-arrow"><ArrowRightIcon size={15} /></span>
            </>
          )}
        </button>
      </div>

      <p style={{ marginTop: 24, fontSize: 13.5, color: 'var(--text-secondary)', textAlign: 'center' }}>
        Already have an account?{' '}
        <Link href="/login" className="underline-grow" style={{ color: 'var(--accent)', fontWeight: 600 }}>
          Log in
        </Link>
      </p>
    </form>
  )
}
