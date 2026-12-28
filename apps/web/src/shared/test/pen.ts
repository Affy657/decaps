import { vi } from 'vitest'

type Stroke = { readonly name: string; readonly values: readonly unknown[] }

class FakePath {
  readonly shape: string

  constructor(shape = '') {
    this.shape = shape
  }
}

const isPen = (value: object): value is CanvasRenderingContext2D => 'fillStyle' in value

export function stubPen() {
  const strokes: Stroke[] = []
  const settings: Record<string, unknown> = { fillStyle: '' }
  const pen = new Proxy(settings, {
    get: (known, name: string) =>
      known[name] ??
      ((...values: unknown[]) => {
        strokes.push({ name, values: [...values, known.fillStyle] })
      }),
  })
  if (!isPen(pen)) throw new TypeError('The pen has no color.')
  vi.stubGlobal('Path2D', FakePath)
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => pen)
  return {
    pen,
    strokes,
    writtenTexts: () =>
      strokes.filter(({ name }) => name === 'fillText').map(({ values }) => values[0]),
    fillsWith: (color: string) =>
      strokes.filter(({ name, values }) => name === 'fill' && values.at(-1) === color),
    wipe: () => strokes.splice(0),
  }
}
