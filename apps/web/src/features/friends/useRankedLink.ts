import { useTexts } from '@/shared/i18n/useTexts'
import { memberPath, PATHS } from '@/shared/paths'
import type { RankedPile } from './ranking'

export function useRankedLink({ username, beerCount, isYou, rank }: RankedPile) {
  const { beer, friends } = useTexts()
  const name = isYou ? friends.you : username
  return {
    to: isYou ? PATHS.profile : memberPath(username),
    'aria-label': friends.ranked(name, beerCount, beer.rank(rank)),
  }
}
