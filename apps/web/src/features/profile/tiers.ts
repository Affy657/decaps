import type { TierStep } from '@/shared/api/client'

export const isReached = (step: TierStep) => step.remainingExperience === 0

export const nextTierOf = (tiers: readonly TierStep[]) => tiers.find((step) => !isReached(step))

export function stepsAhead(tiers: readonly TierStep[]): readonly TierStep[] {
  const lastReached = tiers.findLastIndex(isReached)
  return tiers.slice(Math.max(lastReached, 0))
}
