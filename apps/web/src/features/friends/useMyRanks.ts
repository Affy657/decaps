import { myPlaceIn, rankPiles } from './ranking'
import { useLeaderboard, useWorldLeaderboard } from './useFriends'

export function useMyRanks() {
  const { data: piles = [] } = useLeaderboard()
  const { data: world = [] } = useWorldLeaderboard()
  const me = myPlaceIn(rankPiles(piles))
  return {
    me,
    amongFriends: piles.length > 1 ? (me?.rank ?? null) : null,
    inTheWorld: myPlaceIn(world)?.rank ?? null,
  }
}
