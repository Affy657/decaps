const MS_PER_SECOND = 1000

export const animationDurationOf = (element: Element): number =>
  Number.parseFloat(getComputedStyle(element).animationDuration) * MS_PER_SECOND
