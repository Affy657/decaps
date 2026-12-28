import { useMemo } from 'react'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { useCollection } from '@/features/collection/useCollection'
import { choicesIn, type BeerChoice } from './drink'

export type BeerChoices = ReadonlyMap<string, BeerChoice>

const NO_BEER: readonly CollectedBeer[] = []

export function useBeerChoices(): BeerChoices {
  const beers = useCollection().collection?.beers ?? NO_BEER
  return useMemo(() => new Map(choicesIn(beers).map((choice) => [choice.key, choice])), [beers])
}

export const choiceNamed = (choices: BeerChoices, key: string | null): BeerChoice | undefined =>
  key === null ? undefined : choices.get(key)
