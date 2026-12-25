import { useState } from 'react'
import { keep, readKept } from '@/shared/storage'

const REMEMBERED_VIEW = 'leaderboard-view'

export type LeaderboardView = 'podium' | 'piles'

const rememberedView = (): LeaderboardView =>
  readKept(REMEMBERED_VIEW) === 'piles' ? 'piles' : 'podium'

export function useLeaderboardView() {
  const [view, setView] = useState(rememberedView)
  const show = (next: LeaderboardView) => {
    keep(REMEMBERED_VIEW, next)
    setView(next)
  }
  return { view, show }
}
