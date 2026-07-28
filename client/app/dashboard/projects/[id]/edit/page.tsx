'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { projectsApi } from '@/lib/api'
import { LoadingState, ErrorState } from '@/components/dashboard/Shared'
import ProjectForm, { ProjectFormValues } from '@/components/dashboard/ProjectForm'
import type { Project } from '@/types'

export default function EditProjectPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { user } = useAuth()

  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    projectsApi.getOne(parseInt(id))
      .then((data) => {
        if (user && data.posted_by !== user.user_id) {
          setError('You can only edit your own projects.')
          return
        }
        if (data.status !== 'open') {
          setError('This project can no longer be edited since it\u2019s no longer open.')
          return
        }
        setProject(data)
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load this project.'))
      .finally(() => setLoading(false))
  }, [id, user])

  if (loading) return <LoadingState label="Loading project…" />
  if (error) return <ErrorState message={error} />
  if (!project) return null

  const initialValues: Partial<ProjectFormValues> = {
    title: project.title,
    description: project.description,
    budget_min: String(project.budget_min),
    budget_max: String(project.budget_max),
    deadline: project.deadline.slice(0, 10),
  }

  const handleSubmit = async (values: ProjectFormValues) => {
    await projectsApi.update(project.project_id, values)
    router.push(`/dashboard/projects/${project.project_id}`)
  }

  return (
    <div style={{ maxWidth: 640 }}>
      <button onClick={() => router.back()} style={{ background: 'none', border: 'none', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
        ← Back
      </button>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>Edit project</h2>
      <ProjectForm initialValues={initialValues} submitLabel="Save changes" onSubmit={handleSubmit} />
    </div>
  )
}
