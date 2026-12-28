import { currentSimulation } from '../simulation/simulation'

export async function send(
  request: Request,
  signal: AbortSignal = request.signal,
): Promise<Response> {
  const simulation = currentSimulation()
  if (simulation === null) return globalThis.fetch(request, { signal })
  const { answerSimulated } = await import('../simulation/simulatedAnswers')
  return answerSimulated(simulation, request, signal)
}
