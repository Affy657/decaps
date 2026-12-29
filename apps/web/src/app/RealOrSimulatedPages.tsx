import { QueryClientProvider, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { Outlet } from 'react-router'
import { createQueryClient, PROFILE_KEY } from '@/shared/api/queryClient'
import type { RunningSimulation, Simulation } from '@/shared/simulation/simulation'
import { useSimulation } from '@/shared/simulation/useSimulation'
import { LoadingPage } from './pages/LoadingPage'

function clientFor({ answers, remembered = [] }: Simulation, realClient: QueryClient): QueryClient {
  const client = createQueryClient()
  if (answers?.['GET /me'] === undefined) {
    client.setQueryData(PROFILE_KEY, realClient.getQueryData(PROFILE_KEY))
  }
  for (const { key, data, readAt } of remembered) {
    client.setQueryData(key, data, { updatedAt: readAt })
  }
  return client
}

function SimulatedPages({ running }: { readonly running: RunningSimulation }) {
  const realClient = useQueryClient()
  const { simulation, isArrived } = running
  const client = useMemo(() => clientFor(simulation, realClient), [simulation, realClient])
  if (simulation.isCrashing === true) throw new Error('A simulated crash.')
  return (
    <QueryClientProvider client={client}>
      {isArrived ? <Outlet /> : <LoadingPage />}
    </QueryClientProvider>
  )
}

export function RealOrSimulatedPages() {
  const running = useSimulation()
  return running === null ? <Outlet /> : <SimulatedPages key={running.id} running={running} />
}
