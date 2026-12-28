import { useSyncExternalStore } from 'react'
import { currentSimulation, onSimulationChange } from './simulation'

export const useSimulation = () => useSyncExternalStore(onSimulationChange, currentSimulation)
