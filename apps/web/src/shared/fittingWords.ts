const WORDS = /(?:[^\s-]|[\u00a0\u202f])+/g
const FITTING_SIZE = `min(
  100cqi / (var(--longest-word) * var(--title-letter)),
  100cqi * var(--title-lines) / (var(--title-length) * var(--title-letter))
)`

const FITTING_LINE = `calc(
  (100cqi - var(--space-3)) /
  ((var(--title-length) + var(--detail-length) * var(--detail-share)) * var(--title-letter))
)`

export function fittingOnOneLine(title: string, detail: string) {
  return {
    '--title-length': String(Math.max(1, title.length)),
    '--detail-length': String(detail.length),
    '--fitting-size': FITTING_LINE,
  }
}

export function fittingInCap(words: string) {
  return {
    '--fitting-size': `calc(
      var(--cap-size, var(--cap-size-md)) * var(--cap-words-share) /
      (${words.length} * var(--title-letter))
    )`,
  }
}

export function fittingWords(title: string) {
  const lengths = (title.match(WORDS) ?? []).map((word) => word.length)
  return {
    '--longest-word': String(Math.max(1, ...lengths)),
    '--title-length': String(Math.max(1, title.length)),
    '--fitting-size': FITTING_SIZE,
  }
}
