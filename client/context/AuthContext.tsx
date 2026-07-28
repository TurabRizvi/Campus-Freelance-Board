'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { authApi } from '@/lib/api'
import { saveSession, clearSession, getStoredUser } from '@/lib/auth'
import type { User, LoginPayload, RegisterPayload } from '@/types'

interface AuthContextValue {
  user: User | null
  loading: boolean
  login: (payload: LoginPayload) => Promise<void>
  register: (payload: RegisterPayload) => Promise<{ reg_no: string }>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

// Where each role lands right after login. Admin/teacher/industry dashboards
// aren't built yet — those routes are stubbed as we work through the roles
// one at a time, per the Student → Teacher → Industry → Admin build order.
const ROLE_REDIRECT: Record<string, string> = {
  student: '/dashboard',
  teacher: '/dashboard',
  industry: '/dashboard',
  admin: '/admin',
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    setUser(getStoredUser())
    setLoading(false)
  }, [])

  const login = async (payload: LoginPayload) => {
    const res = await authApi.login(payload)
    saveSession(res.token, res.user)
    setUser(res.user)
    router.push(ROLE_REDIRECT[res.user.role] || '/dashboard')
  }

  const register = async (payload: RegisterPayload) => {
    const res = await authApi.register(payload)
    return { reg_no: res.reg_no }
  }

  const logout = () => {
    clearSession()
    setUser(null)
    router.push('/')
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
