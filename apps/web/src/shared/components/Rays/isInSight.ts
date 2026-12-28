const PICTURES = 'img, image, path, circle, rect'
const CLEAR = 'rgba(0, 0, 0, 0)'

function covers(element: Element): boolean {
  if (element.matches(PICTURES)) return true
  const { backgroundColor, backgroundImage } = getComputedStyle(element)
  return backgroundColor !== CLEAR || backgroundImage !== 'none'
}

export function isInSight(layer: Element, x: number, y: number): boolean {
  const stacked = document.elementsFromPoint(x, y)
  const depth = stacked.findIndex((element) => layer.contains(element))
  return depth !== -1 && !stacked.slice(0, depth).some(covers)
}
