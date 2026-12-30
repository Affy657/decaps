import type { Gtin } from '@/shared/domain/gtin'

const STARTS = [
  { kind: 'book', isSure: true, starts: ['0978', '0979'] },
  { kind: 'anything', isSure: true, starts: ['0977'] },
  { kind: 'pasta', isSure: false, starts: ['08076800', '08076809', '03038350', '03038359'] },
  { kind: 'water', isSure: false, starts: ['03068320', '03057640', '03274080'] },
  { kind: 'toothpaste', isSure: false, starts: ['08718951', '03094905'] },
  { kind: 'shampoo', isSure: false, starts: ['03600542', '03574661'] },
  { kind: 'toiletPaper', isSure: false, starts: ['03133200'] },
  { kind: 'petFood', isSure: false, starts: ['03065890', '03010470'] },
  { kind: 'anything', isSure: false, starts: ['08000500'] },
] as const

export type OtherProductKind = (typeof STARTS)[number]['kind']

export type OtherProduct = {
  readonly kind: OtherProductKind
  readonly isSure: boolean
}

export function otherProductOf(gtin: Gtin): OtherProduct | null {
  const known = STARTS.find(({ starts }) => starts.some((start) => gtin.startsWith(start)))
  return known === undefined ? null : { kind: known.kind, isSure: known.isSure }
}

const HEXADECIMAL = 16

export function phraseOf(phrases: readonly string[], scanId: string): string | undefined {
  return phrases[Number.parseInt(scanId.charAt(0), HEXADECIMAL) % phrases.length]
}
