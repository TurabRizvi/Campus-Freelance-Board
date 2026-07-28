import type { CSSProperties } from 'react'
import { ROLE_FLAG_COLOR, FLAG_LABEL, FLAG_COLOR } from '@/lib/constants'
import type { ProjectFlag } from '@/types'

// A single small colored dot + label — the one reusable pattern for
// showing project/role source (blue=student, orange=teacher, red=industry)
// across the whole app. Color is an identifier only, never a full theme.

export function RoleFlagDot({ role, label }: { role: string; label?: string }) {
  const style = { '--dot-color': ROLE_FLAG_COLOR[role] } as CSSProperties
  return (
    <span className="flag-dot" style={style}>
      {label ?? role}
    </span>
  )
}

export function ProjectFlagDot({ flag, label }: { flag: ProjectFlag; label?: string }) {
  const style = { '--dot-color': FLAG_COLOR[flag] } as CSSProperties
  return (
    <span className="flag-dot" style={style}>
      {label ?? FLAG_LABEL[flag]}
    </span>
  )
}
