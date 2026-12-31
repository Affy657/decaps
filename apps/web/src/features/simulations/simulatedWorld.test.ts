import { describe, expect, it } from 'vitest'
import type { WorldPlace, WorldRanks } from '@/shared/api/client'
import { STATISTICS } from '@/shared/domain/statistic'
import { currentSimulation, startSimulation } from '@/shared/simulation/simulation'
import { answerSimulated } from '@/shared/simulation/simulatedAnswers'
import { SAMPLE_PROFILE } from '@/shared/test/answers'
import { friendsCases } from './memberCases'

const CASES_OF_THE_WORLD = ['podium', 'firstInTheWorld', 'outOfTheWorld', 'emptyWorld'] as const

async function read<Body>(path: string): Promise<Body> {
  const running = currentSimulation()
  if (running === null) throw new Error('No case is running.')
  const { signal } = new AbortController()
  const request = new Request(`https://decaps.test/api${path}`)
  return (await answerSimulated(running, request, signal)).json()
}

describe.each(CASES_OF_THE_WORLD)('the simulated world, when %s', (name) => {
  it.each(STATISTICS)('ranks by %s, and gives me the same rank in the sheet', async (statistic) => {
    startSimulation(friendsCases[name](SAMPLE_PROFILE))
    const places = await read<WorldPlace[]>(`/me/leaderboard/world?by=${statistic}`)
    const ranks = await read<WorldRanks>('/me/leaderboard/world/ranks')
    const scores = places.map((place) => place.scores[statistic])
    expect(scores).toEqual(scores.toSorted((one, other) => other - one))
    expect(places.find(({ isYou }) => isYou)?.rank ?? null).toBe(ranks[statistic])
  })
})

it('orders the simulated world differently from one statistic to the next', async () => {
  startSimulation(friendsCases.podium(SAMPLE_PROFILE))
  const lists = await Promise.all(
    STATISTICS.map((statistic) => read<WorldPlace[]>(`/me/leaderboard/world?by=${statistic}`)),
  )
  const orders = lists.map((places) => places.map(({ username }) => username).join())
  expect(new Set(orders).size).toBe(STATISTICS.length)
})
