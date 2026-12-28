import type { TierStep } from '@/shared/api/client'

export const isReached = (step: TierStep) => step.remainingExperience === 0

export const nextTierOf = (tiers: readonly TierStep[]) => tiers.find((step) => !isReached(step))
