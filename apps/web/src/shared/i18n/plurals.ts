export function pluralsIn(locale: string) {
  const rules = new Intl.PluralRules(locale)
  const numbers = new Intl.NumberFormat(locale)
  return (count: number, one: string, other: string) =>
    `${numbers.format(count)} ${rules.select(count) === 'one' ? one : other}`
}
