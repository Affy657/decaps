import { myPlaceIn, myRankAmong } from './ranking'
import { useLeaderboard, useWorldLeaderboard } from './useFriends'

export function useMyRanks() {
  const { data: piles = [] } = useLeaderboard()
  const { data: world = [] } = useWorldLeaderboard('beers')
  return {
    amongFriends: piles.length > 1 ? myRankAmong(piles, 'beers') : null,
    inTheWorld: myPlaceIn(world)?.rank ?? null,
  }
}
