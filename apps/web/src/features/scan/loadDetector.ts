import { currentSimulation } from '@/shared/simulation/simulation'
import { createDetector, type Detector, type Engine } from './detector'
import { ReaderNotLoaded } from './scannerError'
import { simulatedDetector } from './simulatedDetector'

export async function loadDetector(engine: Engine): Promise<Detector> {
  const code = currentSimulation()?.simulation.scannedCode ?? null
  if (code !== null) return simulatedDetector(code)
  try {
    return await createDetector(engine)
  } catch (cause) {
    throw new ReaderNotLoaded('The reader did not load.', { cause })
  }
}
