import { API_BASE_URL } from './constants'
import { getToken } from './auth'
import type {
  AuthResponse, LoginPayload, RegisterPayload, ContactPayload,
  UserProfileDetail, UserSearchResult, UpdateProfilePayload,
  Project, CreateProjectPayload,
  Proposal, SubmitProposalPayload,
  Contract, AddMilestonePayload,
  Certification,
  Review, SubmitReviewPayload,
  Message, SendMessagePayload,
  Notification,
} from '@/types'

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const isFormData = options.body instanceof FormData

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    const validationError = Array.isArray(data.errors) && data.errors.length
      ? data.errors[0].msg || data.errors[0].message || JSON.stringify(data.errors)
      : data.errors && typeof data.errors === 'object'
      ? Object.values(data.errors)
          .flat()
          .map((value) => (typeof value === 'string' ? value : JSON.stringify(value)))
          .join(', ')
      : undefined

    throw new Error(
      data.error || data.message || validationError || 'Something went wrong. Please try again.'
    )
  }

  return data as T
}

// ==================== AUTH ====================

export const authApi = {
  register: (payload: RegisterPayload) =>
    request<{ message: string; user_id: number; reg_no: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: LoginPayload) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () =>
    request<{ message: string }>('/auth/logout', { method: 'POST' }),
}

// ==================== CONTACT ====================

export const contactApi = {
  submit: (payload: ContactPayload) =>
    request<{ message: string; contact_id: number }>('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
}

// ==================== USERS ====================

export const usersApi = {
  getProfile: (id: number) => request<UserProfileDetail>(`/users/${id}`),

  updateProfile: (id: number, payload: UpdateProfilePayload) =>
    request<{ message: string }>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  search: (q: string) =>
    request<UserSearchResult[]>(`/users/search?q=${encodeURIComponent(q)}`),

  getDirectory: (role?: string) =>
    request<UserSearchResult[]>(`/users/directory${role ? `?role=${role}` : ''}`),
}

// ==================== PROJECTS ====================

export const projectsApi = {
  getAll: (params?: { status?: string; flag?: string; search?: string }) => {
    const qs = new URLSearchParams()
    if (params?.status) qs.set('status', params.status)
    if (params?.flag) qs.set('flag', params.flag)
    if (params?.search) qs.set('search', params.search)
    const query = qs.toString()
    return request<Project[]>(`/projects${query ? `?${query}` : ''}`)
  },

  getMine: () => request<Project[]>('/projects/mine'),

  getOne: (id: number) => request<Project>(`/projects/${id}`),

  create: (payload: CreateProjectPayload) =>
    request<{ message: string; project: Project }>('/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: Partial<CreateProjectPayload> & { status?: string }) =>
    request<{ message: string; project: Project }>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  remove: (id: number) =>
    request<{ message: string }>(`/projects/${id}`, { method: 'DELETE' }),
}

// ==================== PROPOSALS ====================

export const proposalsApi = {
  getMine: () => request<Proposal[]>('/proposals/mine'),

  getForProject: (projectId: number) =>
    request<Proposal[]>(`/proposals/project/${projectId}`),

  submit: (payload: SubmitProposalPayload) =>
    request<{ message: string; proposal: Proposal }>('/proposals', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  accept: (id: number) =>
    request<{ message: string; contract: Contract }>(`/proposals/${id}/accept`, { method: 'PUT' }),

  reject: (id: number) =>
    request<{ message: string }>(`/proposals/${id}/reject`, { method: 'PUT' }),

  withdraw: (id: number) =>
    request<{ message: string }>(`/proposals/${id}/withdraw`, { method: 'PUT' }),
}

// ==================== CONTRACTS ====================

export const contractsApi = {
  getMine: () => request<Contract[]>('/contracts/mine'),

  getOne: (id: number) => request<Contract>(`/contracts/${id}`),

  addMilestones: (id: number, milestones: AddMilestonePayload[]) =>
    request<{ message: string }>(`/contracts/${id}/milestones`, {
      method: 'POST',
      body: JSON.stringify({ milestones }),
    }),

  updateMilestone: (
    contractId: number,
    milestoneId: number,
    payload: { status: string; notes?: string; file_path?: string }
  ) =>
    request<{ message: string; milestone: unknown }>(
      `/contracts/${contractId}/milestones/${milestoneId}`,
      { method: 'PUT', body: JSON.stringify(payload) }
    ),

  complete: (id: number) =>
    request<{ message: string }>(`/contracts/${id}/complete`, { method: 'PUT' }),
}

// ==================== CERTIFICATIONS ====================

export const certificationsApi = {
  getMine: () => request<Certification[]>('/certifications/mine'),

  upload: (payload: { cert_name: string; issuing_body: string; issue_date: string; expiry_date?: string; file: File }) => {
    const formData = new FormData()
    formData.append('cert_name', payload.cert_name)
    formData.append('issuing_body', payload.issuing_body)
    formData.append('issue_date', payload.issue_date)
    if (payload.expiry_date) formData.append('expiry_date', payload.expiry_date)
    formData.append('file', payload.file)

    return request<{ message: string; cert: Certification }>('/certifications', {
      method: 'POST',
      body: formData,
    })
  },

  remove: (id: number) =>
    request<{ message: string }>(`/certifications/${id}`, { method: 'DELETE' }),
}

// ==================== REVIEWS ====================

export const reviewsApi = {
  getForUser: (userId: number) => request<Review[]>(`/reviews/user/${userId}`),

  submit: (payload: SubmitReviewPayload) =>
    request<{ message: string; review: Review }>('/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
}

// ==================== MESSAGES ====================

export const messagesApi = {
  getInbox: () => request<Message[]>('/messages/inbox'),

  getConversation: (userId: number) => request<Message[]>(`/messages/${userId}`),

  getUnreadCount: () => request<{ unread: number }>('/messages/unread'),

  send: (payload: SendMessagePayload) =>
    request<{ message: string; data: Message }>('/messages', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  remove: (id: number) =>
    request<{ message: string }>(`/messages/${id}`, { method: 'DELETE' }),
}

// ==================== NOTIFICATIONS ====================

export const notificationsApi = {
  getAll: () => request<Notification[]>('/notifications'),

  getUnreadCount: () => request<{ unread: number }>('/notifications/unread'),

  markAsRead: (id: number) =>
    request<{ message: string }>(`/notifications/${id}/read`, { method: 'PUT' }),

  markAllAsRead: () =>
    request<{ message: string }>('/notifications/read-all', { method: 'PUT' }),
}
