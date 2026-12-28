const WRITTEN_NUMBER = /^\d+(?:[.,]\d*)?$/

type NumberLimits = { readonly decimals: number; readonly highest: number }

export function numberIn(typed: string, { decimals, highest }: NumberLimits): number | null {
  const written = typed.trim()
  if (!WRITTEN_NUMBER.test(written)) return null
  const number = Number(written.replace(',', '.'))
  return number > highest || Number(number.toFixed(decimals)) !== number ? null : number
}
