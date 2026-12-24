import { toGtin, type Gtin } from '@/shared/domain/gtin'

const SHORTEST_CODE = 8
export const LONGEST_CODE = 13
const CODE_LENGTHS: ReadonlySet<number> = new Set([SHORTEST_CODE, 12, LONGEST_CODE])

export type TypingProblem = 'wrongLength' | 'wrongCode'
type TypedCode = { readonly gtin: Gtin } | { readonly problem: TypingProblem }

export function onlyDigits(typed: string): string {
  return typed.replaceAll(/\D/g, '').slice(0, LONGEST_CODE)
}

export function readTypedCode(digits: string): TypedCode {
  if (!CODE_LENGTHS.has(digits.length)) return { problem: 'wrongLength' }
  const isUpcE = digits.length === SHORTEST_CODE && digits.startsWith('0')
  const gtin = toGtin(digits, isUpcE ? 'upc_e' : 'ean_13')
  return gtin === null ? { problem: 'wrongCode' } : { gtin }
}
