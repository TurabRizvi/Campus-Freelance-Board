// ============================================================
// Shared types — kept in sync with the real backend contracts
// (schema.prisma + controller response shapes), not assumptions.
// ============================================================

export type Role = 'student' | 'teacher' | 'industry' | 'admin'
export type UserStatus = 'pending' | 'active' | 'suspended' | 'rejected'
export type ProjectFlag = 'blue' | 'orange' | 'red'
export type ProjectVisibility = 'public' | 'restricted'
export type ProjectStatus = 'open' | 'in_progress' | 'completed' | 'cancelled' | 'disputed'
export type ProposalStatus = 'pending' | 'accepted' | 'rejected' | 'withdrawn'
export type ContractStatus = 'active' | 'completed' | 'cancelled' | 'disputed'
export type MilestoneStatus = 'pending' | 'submitted' | 'approved' | 'rejected'
export type CertStatus = 'pending' | 'approved' | 'rejected' | 'expired'
export type DisputeStatus = 'open' | 'resolved' | 'closed'

// ---------------- Auth / User ----------------

export interface User {
  user_id: number
  reg_no: string
  full_name: string
  email: string
  role: Role
  status: UserStatus
  profile_photo?: string | null
}

export interface StudentProfile {
  user_id: number
  bio?: string | null
  portfolio_link?: string | null
  department?: string | null
  semester?: number | null
  can_freelance?: boolean
  can_post_projects?: boolean
}

export interface Skill {
  skill_id: number
  name: string
  category?: string | null
}

export interface FreelancerSkill {
  skill: Skill
  proficiency?: 'beginner' | 'intermediate' | 'expert'
}

export interface ReputationScore {
  user_id: number
  avg_rating: number
  total_reviews: number
  completed_projects: number
  weighted_score: number
  last_calculated?: string
}

export interface UserProfileDetail extends User {
  created_at: string
  student_profile?: StudentProfile | null
  teacher_profile?: Record<string, unknown> | null
  industry_profile?: Record<string, unknown> | null
  reputation_score?: ReputationScore | null
  certifications?: Certification[]
  freelancer_skills?: FreelancerSkill[]
}

export interface UserSearchResult {
  user_id: number
  full_name: string
  reg_no: string
  role: Role
  profile_photo?: string | null
}

export interface AuthResponse {
  message: string
  token: string
  user: User
}

export interface RegisterPayload {
  role: Role
  full_name: string
  email: string
  password: string
  reg_no?: string
  department?: string
  semester?: string
  designation?: string
  company_name?: string
  company_email?: string
  industry_type?: string
  company_website?: string
  company_address?: string
}

export interface LoginPayload {
  reg_no: string
  password: string
}

export interface UpdateProfilePayload {
  full_name?: string
  profile_photo?: string
  bio?: string
  portfolio_link?: string
  department?: string
  semester?: string
  designation?: string
  company_name?: string
  company_email?: string
  industry_type?: string
  company_website?: string
  company_address?: string
}

// ---------------- Contact ----------------

export interface ContactPayload {
  name: string
  email: string
  subject: string
  message: string
}

// ---------------- Projects ----------------

export interface ProjectPoster {
  user_id: number
  full_name: string
  reg_no: string
  role: Role
  reputation_score?: number
}

export interface Project {
  project_id: number
  posted_by: number
  title: string
  description: string
  budget_min: number
  budget_max: number
  deadline: string
  status: ProjectStatus
  flag: ProjectFlag
  visibility: ProjectVisibility
  created_at: string
  poster?: ProjectPoster
  skills?: { skill: Skill }[]
  _count?: { proposals: number }
}

export interface CreateProjectPayload {
  title: string
  description: string
  budget_min: string
  budget_max: string
  deadline: string
  skills?: number[]
}

// ---------------- Proposals ----------------

export interface ProposalFreelancer {
  user_id: number
  full_name: string
  reg_no: string
  reputation_score?: number
  freelancer_skills?: FreelancerSkill[]
}

export interface Proposal {
  proposal_id: number
  project_id: number
  freelancer_id: number
  cover_letter: string
  proposed_amount: number
  estimated_days: number
  status: ProposalStatus
  submitted_at: string
  project?: {
    project_id: number
    title: string
    budget_min: number
    budget_max: number
    deadline: string
    status: ProjectStatus
    flag: ProjectFlag
    poster?: { full_name: string; role: Role }
  }
  freelancer?: ProposalFreelancer
}

export interface SubmitProposalPayload {
  project_id: number
  cover_letter: string
  proposed_amount: string
  estimated_days: string
}

// ---------------- Contracts / Milestones ----------------

export interface Milestone {
  milestone_id: number
  contract_id: number
  title: string
  description?: string | null
  amount: number
  due_date: string
  order_no: number
  status: MilestoneStatus
}

export interface Contract {
  contract_id: number
  project_id: number
  proposal_id: number
  client_id: number
  freelancer_id: number
  agreed_amount: number
  start_date: string
  end_date: string
  status: ContractStatus
  created_at: string
  project?: { title: string; flag: ProjectFlag }
  client?: { user_id: number; full_name: string; reg_no: string; role?: Role }
  freelancer?: { user_id: number; full_name: string; reg_no: string; role?: Role; reputation_score?: number }
  milestones?: Milestone[]
  _count?: { milestones: number }
  reviews?: Review[]
  dispute?: unknown | null
}

export interface AddMilestonePayload {
  title: string
  description?: string
  amount: string
  due_date: string
}

// ---------------- Certifications ----------------

export interface Certification {
  cert_id: number
  user_id: number
  cert_name: string
  issuing_body: string
  issue_date: string
  expiry_date?: string | null
  file_path: string
  status: CertStatus
  verified_by?: number | null
  verified_at?: string | null
  user?: { user_id: number; full_name: string; reg_no: string }
}

export interface UploadCertPayload {
  cert_name: string
  issuing_body: string
  issue_date: string
  expiry_date?: string
  file: File
}

// ---------------- Reviews ----------------

export interface Review {
  review_id: number
  contract_id: number
  reviewer_id: number
  reviewee_id: number
  rating: number
  comment?: string | null
  created_at: string
  reviewer?: { full_name: string; reg_no: string; role: Role }
  contract?: { project?: { title: string } }
}

export interface SubmitReviewPayload {
  contract_id: number
  reviewee_id: number
  rating: number
  comment?: string
}

// ---------------- Messages ----------------

export interface MessageUser {
  user_id: number
  full_name: string
  reg_no: string
}

export interface Message {
  message_id: number
  sender_id: number
  receiver_id: number
  content: string
  contract_id?: number | null
  is_read: boolean
  sent_at: string
  sender?: MessageUser
  receiver?: MessageUser
}

export interface SendMessagePayload {
  receiver_id: number
  content: string
  contract_id?: number
}

// ---------------- Notifications ----------------

export interface Notification {
  notification_id: number
  user_id: number
  type: string
  message: string
  reference_id?: number | null
  reference_type?: string | null
  is_read: boolean
  created_at: string
}

// ---------------- Misc ----------------

export interface ApiError {
  error: string
}
