import type { Metadata } from 'next'
import LoginForm from '@/components/forms/LoginForm'

export const metadata: Metadata = {
  title: 'Log in — Campus Freelance Board',
}

export default function LoginPage() {
  return <LoginForm />
}
