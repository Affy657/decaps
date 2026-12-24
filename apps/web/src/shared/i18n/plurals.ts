export function pluralsIn(locale: string) {
  const rules = new Intl.PluralRules(locale)
  return (count: number, one: string, other: string) =>
    `${count} ${rules.select(count) === 'one' ? one : other}`
}
