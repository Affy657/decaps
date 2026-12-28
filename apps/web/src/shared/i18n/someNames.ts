export function someNames(names: readonly string[], others: string): readonly string[] {
  const [first = '', second = '', ...rest] = names
  return rest.length > 1 ? [first, second, `${rest.length} ${others}`] : names
}
