import { currentSimulation } from './simulation/simulation'

export function readKept(name: string): string | null {
  const simulated = currentSimulation()?.kept.get(name)
  if (simulated !== undefined) return simulated
  try {
    return localStorage.getItem(name)
  } catch {
    return null
  }
}

export function readKeptData(name: string): unknown {
  try {
    return JSON.parse(readKept(name) ?? 'null')
  } catch {
    return null
  }
}

export function keep(name: string, value: string): void {
  const simulation = currentSimulation()
  if (simulation !== null) {
    simulation.kept.set(name, value)
    return
  }
  try {
    localStorage.setItem(name, value)
  } catch {
    return
  }
}

export function forget(name: string): void {
  const simulation = currentSimulation()
  if (simulation !== null) {
    simulation.kept.set(name, null)
    return
  }
  try {
    localStorage.removeItem(name)
  } catch {
    return
  }
}
