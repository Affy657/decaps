import {
  BEER_FORMATS,
  containerOf,
  FORMAT_KINDS,
  volumeOf,
  type BeerFormat,
  type ContainerKind,
} from '@/shared/domain/format'

const USUAL_VOLUMES: Partial<Record<ContainerKind, readonly number[]>> = {
  bottle: [25, 33, 37.5, 50, 66, 75, 150],
  can: [25, 33, 35.5, 44, 47.3, 50, 56.8],
}

const isOrdinary = (format: BeerFormat) => FORMAT_KINDS[format] === containerOf(format)

export function usualVolumesOf(container: ContainerKind): readonly number[] {
  return USUAL_VOLUMES[container] ?? volumesOf(container)
}

export function isUsual(container: ContainerKind, volume: number): boolean {
  return usualVolumesOf(container).includes(volume)
}

export function volumesOf(container: ContainerKind): readonly number[] {
  const formats = BEER_FORMATS.filter((format) => containerOf(format) === container)
  return [...new Set(formats.map(volumeOf))].toSorted((one, other) => one - other)
}

export function formatsOf(container: ContainerKind, volume: number): readonly BeerFormat[] {
  return BEER_FORMATS.filter(
    (format) => containerOf(format) === container && volumeOf(format) === volume,
  ).toSorted((one, other) => Number(isOrdinary(other)) - Number(isOrdinary(one)))
}
