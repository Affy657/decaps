import { firstGtin, type Gtin } from '@/shared/domain/gtin'
import { usernameInLink } from '@/shared/paths'
import type { DetectedCode } from './detector'

export type ScannedCode =
  | { readonly kind: 'beer'; readonly gtin: Gtin }
  | { readonly kind: 'member'; readonly username: string }

function firstUsername(codes: readonly DetectedCode[]): string | null {
  for (const { rawValue } of codes) {
    const username = usernameInLink(rawValue)
    if (username !== null) return username
  }
  return null
}

export function firstUsefulCode(codes: readonly DetectedCode[]): ScannedCode | null {
  const gtin = firstGtin(codes)
  if (gtin !== null) return { kind: 'beer', gtin }
  const username = firstUsername(codes)
  return username === null ? null : { kind: 'member', username }
}

export function isSameCode(first: ScannedCode | null, second: ScannedCode | null): boolean {
  if (first?.kind === 'beer') return second?.kind === 'beer' && first.gtin === second.gtin
  return second?.kind === 'member' && first?.username === second.username
}
