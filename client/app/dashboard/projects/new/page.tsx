'use client'

import { useRouter } from 'next/navigation'
import { projectsApi } from '@/lib/api'
import ProjectForm, { ProjectFormValues } from '@/components/dashboard/ProjectForm'

export default function NewProjectPage() {
  const router = useRouter()

  const handleSubmit = async (values: ProjectFormValues) => {
    const res = await projectsApi.create(values)
    router.push(`/dashboard/projects/${res.project.project_id}`)
  }

  return (
    <div style={{ maxWidth: 640 }}>
      <button onClick={() => router.back()} style={{ background: 'none', border: 'none', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
        ← Back
      </button>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Post a project</h2>
      <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginBottom: 20 }}>
        Your project will be posted with the flag matching your role.
      </p>
      <ProjectForm submitLabel="Post project" onSubmit={handleSubmit} />
    </div>
  )
}
