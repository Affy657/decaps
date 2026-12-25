const WORDS = /[^\s-]+/g
const TITLE_WIDTH = '(100cqi - var(--beside-title, 0px))'
const FITTING_SIZE = `min(
  ${TITLE_WIDTH} / (var(--longest-word) * var(--title-letter)),
  ${TITLE_WIDTH} * var(--title-lines) / (var(--title-length) * var(--title-letter))
)`

export function fittingWords(title: string) {
  const lengths = (title.match(WORDS) ?? []).map((word) => word.length)
  return {
    '--longest-word': String(Math.max(1, ...lengths)),
    '--title-length': String(Math.max(1, title.length)),
    '--fitting-size': FITTING_SIZE,
  }
}
