const WORDS = /[^\s-]+/g

export function fittingWords(title: string) {
  const lengths = (title.match(WORDS) ?? []).map((word) => word.length)
  return { '--longest-word': String(Math.max(1, ...lengths)) }
}
