'use client'

import { useState, FormEvent } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { EyeIcon, ArrowRightIcon, SpinnerIcon } from '@/components/ui/Icons'

export default function LoginForm() {
  const { login } = useAuth()
  const [regNo, setRegNo] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login({ reg_no: regNo.trim(), password })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>
        <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--accent)' }} />
        WELCOME BACK
      </span>
      <h1 style={{ fontSize: 30, marginTop: 14, marginBottom: 8 }}>Log in to your account</h1>
      <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 30 }}>
        Use the registration number you signed up with.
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

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="field">
          <label htmlFor="reg_no">Registration number</label>
          <input
            id="reg_no"
            type="text"
            placeholder="e.g. BAI251085 or IND-0047"
            value={regNo}
            onChange={(e) => setRegNo(e.target.value)}
            required
            autoComplete="username"
          />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <div style={{ position: 'relative' }}>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              style={{ paddingRight: 44 }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              style={{
                position: 'absolute',
                right: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: 'var(--text-tertiary)',
                display: 'flex',
              }}
            >
              <EyeIcon size={17} off={showPassword} />
            </button>
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: 6, padding: '13px 22px', justifyContent: 'center' }}>
          {loading ? (
            <>
              <SpinnerIcon size={15} /> Logging in…
            </>
          ) : (
            <>
              Log in <span className="btn-arrow"><ArrowRightIcon size={15} /></span>
            </>
          )}
        </button>
      </div>

      <p style={{ marginTop: 26, fontSize: 13.5, color: 'var(--text-secondary)', textAlign: 'center' }}>
        Don't have an account?{' '}
        <Link href="/register" className="underline-grow" style={{ color: 'var(--accent)', fontWeight: 600 }}>
          Register here
        </Link>
      </p>
    </form>
  )
}
