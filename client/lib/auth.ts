import { TOKEN_KEY, USER_KEY } from './constants'
import type { User } from '@/types'

// Token is stored in BOTH localStorage (used by lib/api.ts for
// Authorization headers) and a cookie (used by proxy.ts route guards,
// since middleware/proxy can't read localStorage).

export function saveSession(token: string, user: User) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  document.cookie = `cfb_token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`
  document.cookie = `cfb_role=${user.role}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  document.cookie = 'cfb_token=; path=/; max-age=0'
  document.cookie = 'cfb_role=; path=/; max-age=0'
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(TOKEN_KEY)
}

export function getStoredUser(): User | null {
  if (typeof window === 'undefined') return null
  const raw = localStorage.getItem(USER_KEY)
  return raw ? JSON.parse(raw) : null
}
