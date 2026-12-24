import { printedCode, toGtin } from '@/shared/domain/gtin'

export function shownCode(gtin: string): string {
  const code = toGtin(gtin, 'ean_13')
  return code === null ? gtin : printedCode(code)
}
