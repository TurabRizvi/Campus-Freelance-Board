import type { CSSProperties, ReactNode } from 'react'
import { SpinnerIcon } from '@/components/ui/Icons'

export function StatusBadge({ label, color }: { label: string; color: string }) {
  return (
    <span className="badge" style={{ '--badge-color': color } as CSSProperties}>
      {label}
    </span>
  )
}

export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="empty-state">
      {icon && <div style={{ marginBottom: 14, display: 'flex', justifyContent: 'center', color: 'var(--text-tertiary)' }}>{icon}</div>}
      <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>{title}</div>
      {text && <p style={{ fontSize: 13.5, color: 'var(--text-tertiary)', marginBottom: action ? 18 : 0 }}>{text}</p>}
      {action}
    </div>
  )
}

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 60, color: 'var(--text-tertiary)', fontSize: 13.5 }}>
      <SpinnerIcon size={16} /> {label}
    </div>
  )
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div
      style={{
        background: 'color-mix(in srgb, var(--danger) 10%, transparent)',
        border: '1px solid var(--danger)',
        color: 'var(--danger)',
        borderRadius: 10,
        padding: '14px 18px',
        fontSize: 13.5,
      }}
    >
      {message}
    </div>
  )
}
