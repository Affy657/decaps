const paths = new Map<string, Path2D>()

export function pathOf(shape: string): Path2D {
  const path = paths.get(shape) ?? new Path2D(shape)
  paths.set(shape, path)
  return path
}
