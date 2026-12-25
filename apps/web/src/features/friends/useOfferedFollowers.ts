import { useState } from 'react'
import type { MemberSummary } from '@/shared/api/client'

const OFFERED = 2

export function useOfferedFollowers(followers: readonly MemberSummary[]): readonly MemberSummary[] {
  const [offered, setOffered] = useState<readonly string[]>([])
  const wasOffered = ({ username }: MemberSummary) => offered.includes(username)
  const newcomers = followers
    .filter((follower) => !follower.followed && !wasOffered(follower))
    .slice(0, OFFERED - offered.length)
  if (newcomers.length > 0) {
    setOffered([...offered, ...newcomers.map(({ username }) => username)])
  }
  return followers.filter(wasOffered)
}
