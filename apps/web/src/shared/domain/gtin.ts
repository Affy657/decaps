import type { Brand } from './brand'

export type Gtin = Brand<string, 'Gtin'>

const GTIN_LENGTH = 14
const DIGITAL_LINK = /(?:^|\/)01\/(\d{8,14})(?:[/?#]|$)/
const ELEMENT_STRING = /^(?:\(01\)|01)(\d{14})/

export function hasValidCheckDigit(digits: string): boolean {
  const body = digits.slice(0, -1)
  const check = Number(digits.at(-1))
  let sum = 0
  for (let i = 0; i < body.length; i += 1) {
    const digit = Number(body[body.length - 1 - i])
    sum += i % 2 === 0 ? digit * 3 : digit
  }
  return (10 - (sum % 10)) % 10 === check
}

export function expandUpcE(upcE: string): string {
  const [n, x1, x2, x3, x4, x5, x6, c] = upcE
  switch (x6) {
    case '0':
    case '1':
    case '2':
      return `${n}${x1}${x2}${x6}0000${x3}${x4}${x5}${c}`
    case '3':
      return `${n}${x1}${x2}${x3}00000${x4}${x5}${c}`
    case '4':
      return `${n}${x1}${x2}${x3}${x4}00000${x5}${c}`
    default:
      return `${n}${x1}${x2}${x3}${x4}${x5}0000${x6}${c}`
  }
}

function pickDigits(rawValue: string, format: string): string | null {
  const value = rawValue.trim()
  if (format === 'upc_e' && /^\d{8}$/.test(value)) return expandUpcE(value)
  const elementString = ELEMENT_STRING.exec(value)?.[1]
  if (elementString !== undefined) return elementString
  if (/^\d+$/.test(value)) return value
  return DIGITAL_LINK.exec(value)?.[1] ?? null
}

function isGtin(digits: string): digits is Gtin {
  return digits.length === GTIN_LENGTH && hasValidCheckDigit(digits)
}

export function toGtin(rawValue: string, format: string): Gtin | null {
  const digits = pickDigits(rawValue, format)
  if (digits === null || ![8, 12, 13, 14].includes(digits.length)) return null
  const padded = digits.padStart(GTIN_LENGTH, '0')
  return isGtin(padded) ? padded : null
}

export function firstGtin(
  codes: readonly { readonly rawValue: string; readonly format: string }[],
): Gtin | null {
  for (const { rawValue, format } of codes) {
    const gtin = toGtin(rawValue, format)
    if (gtin !== null) return gtin
  }
  return null
}

const EAN_8_PADDING = '000000'
const HALF_LENGTH = 6

export function printedCode(gtin: Gtin): string {
  if (gtin.startsWith(EAN_8_PADDING)) return `${gtin.slice(6, 10)} ${gtin.slice(10)}`
  const lead = gtin.slice(0, -2 * HALF_LENGTH).replace(/^0/, '')
  return `${lead} ${gtin.slice(-2 * HALF_LENGTH, -HALF_LENGTH)} ${gtin.slice(-HALF_LENGTH)}`
}
