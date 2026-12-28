import { useQueryClient } from '@tanstack/react-query'
import { FlaskConical } from 'lucide-react'
import { lazy, Suspense, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useLocation, useNavigate } from 'react-router'
import type { Profile } from '@/shared/api/client'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import {
  moveSimulation,
  startSimulation,
  stopSimulation,
  type Simulation,
} from '@/shared/simulation/simulation'
import { useSimulation } from '@/shared/simulation/useSimulation'
import styles from './TestButton.module.css'
import type { SimulationSheetProps } from './SimulationSheet'

const SimulationSheet = lazy(async () => {
  const [{ SimulationSheet: Sheet }, { simulations }] = await Promise.all([
    import('./SimulationSheet'),
    loadPageTexts(),
  ])
  return {
    default: (props: Omit<SimulationSheetProps, 'texts'>) => (
      <Sheet {...props} texts={simulations} />
    ),
  }
})

function useSimulating() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const isRunning = useSimulation() !== null
  const startedFrom = useRef('')

  const start = async (simulation: Simulation) => {
    if (!isRunning) startedFrom.current = pathname + search
    await queryClient.cancelQueries()
    flushSync(() => startSimulation(simulation))
    await navigate(simulation.path)
    moveSimulation(true)
  }
  const stop = async () => {
    flushSync(() => moveSimulation(false))
    await navigate(startedFrom.current, { replace: true })
    stopSimulation()
  }
  return { isRunning, start, stop }
}

export function TestButton({ profile }: { readonly profile: Profile }) {
  const { simulation } = useTexts()
  const { isRunning, start, stop } = useSimulating()
  const [isOpen, setIsOpen] = useState(false)
  const [isWanted, setIsWanted] = useState(false)

  const open = () => {
    setIsWanted(true)
    setIsOpen(true)
  }
  const choose = (chosen: Simulation) => {
    setIsOpen(false)
    void start(chosen)
  }
  const leave = () => {
    setIsOpen(false)
    void stop()
  }

  return (
    <>
      <div className={styles.corner}>
        <IconButton icon={FlaskConical} ariaLabel={simulation.open} variant="test" onClick={open} />
      </div>
      {isWanted && (
        <Suspense fallback={null}>
          <SimulationSheet
            open={isOpen}
            profile={profile}
            onChoose={choose}
            onStop={isRunning ? leave : undefined}
            onClose={() => setIsOpen(false)}
          />
        </Suspense>
      )}
    </>
  )
}
