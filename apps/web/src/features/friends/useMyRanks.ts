import { myPlaceIn, rankPiles } from './ranking'
import { useLeaderboard, useWorldLeaderboard } from './useFriends'

export function useMyRanks() {
  const { data: piles = [] } = useLeaderboard()
  const { data: world = [] } = useWorldLeaderboard()
  return {
    amongFriends: piles.length > 1 ? (myPlaceIn(rankPiles(piles))?.rank ?? null) : null,
    inTheWorld: myPlaceIn(world)?.rank ?? null,
  }
}
