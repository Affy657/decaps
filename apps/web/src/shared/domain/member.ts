const UNKNOWN_INITIAL = '?'

export function initialOf(name: string): string {
  const [firstLetter] = name.trim()
  return firstLetter?.toLocaleUpperCase('fr') ?? UNKNOWN_INITIAL
}
