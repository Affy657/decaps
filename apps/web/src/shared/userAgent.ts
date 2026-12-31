import { currentSimulation } from './simulation/simulation'

export const userAgent = (): string =>
  currentSimulation()?.simulation.userAgent ?? navigator.userAgent
