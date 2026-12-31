import type { Recap } from '@/shared/api/client'

export type LevelFill = { readonly level: number; readonly from: number; readonly to: number }

export function levelFills({
  progressBefore: before,
  progress: after,
}: Pick<Recap, 'progressBefore' | 'progress'>): readonly LevelFill[] {
  if (before.level === after.level) {
    return [{ level: after.level, from: before.levelProgress, to: after.levelProgress }]
  }
  return [
    { level: before.level, from: before.levelProgress, to: 1 },
    { level: after.level, from: 0, to: after.levelProgress },
  ]
}
