import type { Progress } from '@/shared/api/client'

export function hasGainedLevel(
  { levelProgress, remainingExperience }: Progress,
  earnedExperience: number,
): boolean {
  const experienceInLevel = Math.round((remainingExperience * levelProgress) / (1 - levelProgress))
  return experienceInLevel < earnedExperience
}
