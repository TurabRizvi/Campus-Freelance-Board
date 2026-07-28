'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { contractsApi } from '@/lib/api'
import { LoadingState, ErrorState, EmptyState, StatusBadge } from '@/components/dashboard/Shared'
import { ProjectFlagDot } from '@/components/features/FlagDot'
import { CONTRACT_STATUS } from '@/lib/constants'
import type { Contract } from '@/types'

export default function ContractsPage() {
  const { user } = useAuth()
  const [contracts, setContracts] = useState<Contract[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    contractsApi.getMine()
      .then(setContracts)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load contracts.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingState label="Loading contracts…" />
  if (error) return <ErrorState message={error} />

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 800 }}>
      {contracts.length === 0 ? (
        <div className="card" style={{ padding: 20 }}>
          <EmptyState title="No contracts yet" text="Once a proposal is accepted, the contract will show up here." />
        </div>
      ) : (
        contracts.map((c) => {
          const statusInfo = CONTRACT_STATUS[c.status]
          const isClient = user?.user_id === c.client_id
          const approvedCount = c.milestones?.filter((m) => m.status === 'approved').length ?? 0
          const totalCount = c._count?.milestones ?? c.milestones?.length ?? 0

          return (
            <Link key={c.contract_id} href={`/dashboard/contracts/${c.contract_id}`} className="card card-hover" style={{ padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{c.project?.title}</div>
                  <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 10 }}>
                    {c.project?.flag && <ProjectFlagDot flag={c.project.flag} />}
                    <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                      {isClient ? `Freelancer: ${c.freelancer?.full_name}` : `Client: ${c.client?.full_name}`}
                    </span>
                  </div>
                </div>
                <StatusBadge label={statusInfo.label} color={statusInfo.color} />
              </div>

              <div style={{ display: 'flex', gap: 24, marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)' }}>Agreed amount</div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>Rs {c.agreed_amount.toLocaleString()}</div>
                </div>
                <div>
                  <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)' }}>Milestones</div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{approvedCount} / {totalCount} approved</div>
                </div>
                <div>
                  <div style={{ fontSize: 10.5, color: 'var(--text-tertiary)' }}>Your role</div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{isClient ? 'Client' : 'Freelancer'}</div>
                </div>
              </div>
            </Link>
          )
        })
      )}
    </div>
  )
}
