export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export const UPLOADS_BASE_URL =
  process.env.NEXT_PUBLIC_UPLOADS_URL || 'http://localhost:5000'

// Every role maps 1:1 to the project flag color it produces when posting.
export const ROLE_FLAG_COLOR: Record<string, string> = {
  student: 'var(--accent-blue)',
  teacher: 'var(--accent-orange)',
  industry: 'var(--accent-purple)',
}

export const ROLE_LABEL: Record<string, string> = {
  student: 'Student',
  teacher: 'Teacher / Faculty',
  industry: 'Industry Client',
  admin: 'Administrator',
}

// Project flags — identifier dots only, per the earlier design decision.
export const FLAG_LABEL: Record<string, string> = {
  blue: 'Student',
  orange: 'Teacher',
  red: 'Industry',
}
export const FLAG_COLOR: Record<string, string> = {
  blue: 'var(--flag-blue)',
  orange: 'var(--flag-orange)',
  red: 'var(--flag-red)',
}

export const STATUS_MESSAGE: Record<string, string> = {
  pending: 'Your account is pending admin verification.',
  rejected: 'Your account application was not approved.',
  suspended: 'Your account has been suspended.',
}

// ---------------- Status labels + colors (badges throughout the dashboard) ----------------

export const PROJECT_STATUS: Record<string, { label: string; color: string }> = {
  open: { label: 'Open', color: 'var(--success)' },
  in_progress: { label: 'In Progress', color: 'var(--accent-blue)' },
  completed: { label: 'Completed', color: 'var(--text-tertiary)' },
  cancelled: { label: 'Cancelled', color: 'var(--danger)' },
  disputed: { label: 'Disputed', color: 'var(--warning)' },
}

export const PROPOSAL_STATUS: Record<string, { label: string; color: string }> = {
  pending: { label: 'Pending', color: 'var(--warning)' },
  accepted: { label: 'Accepted', color: 'var(--success)' },
  rejected: { label: 'Rejected', color: 'var(--danger)' },
  withdrawn: { label: 'Withdrawn', color: 'var(--text-tertiary)' },
}

export const CONTRACT_STATUS: Record<string, { label: string; color: string }> = {
  active: { label: 'Active', color: 'var(--accent-blue)' },
  completed: { label: 'Completed', color: 'var(--success)' },
  cancelled: { label: 'Cancelled', color: 'var(--text-tertiary)' },
  disputed: { label: 'Disputed', color: 'var(--danger)' },
}

export const MILESTONE_STATUS: Record<string, { label: string; color: string }> = {
  pending: { label: 'Pending', color: 'var(--text-tertiary)' },
  submitted: { label: 'Submitted', color: 'var(--warning)' },
  approved: { label: 'Approved', color: 'var(--success)' },
  rejected: { label: 'Rejected', color: 'var(--danger)' },
}

export const CERT_STATUS: Record<string, { label: string; color: string }> = {
  pending: { label: 'Pending Review', color: 'var(--warning)' },
  approved: { label: 'Approved', color: 'var(--success)' },
  rejected: { label: 'Rejected', color: 'var(--danger)' },
  expired: { label: 'Expired', color: 'var(--text-tertiary)' },
}

export const SOCIAL_LINKS = {
  linkedin: 'https://www.linkedin.com/in/turab-rizvi-1b6719376',
  github: 'https://github.com/TurabRizvi',
}

export const TOKEN_KEY = 'cfb_token'
export const USER_KEY = 'cfb_user'
export const THEME_KEY = 'cfb_theme'
