import { FORMAT_KINDS, volumeOf, type BeerFormat } from '@/shared/domain/format'
import type { Texts } from '@/shared/i18n/texts'

export const formatName = (format: BeerFormat, { beer }: Texts): string =>
  `${beer.formatKinds[FORMAT_KINDS[format]]} ${beer.volume(volumeOf(format))}`

export const formatInSentence = (format: BeerFormat, { beer }: Texts): string =>
  `${beer.formatKinds[FORMAT_KINDS[format]].toLowerCase()} ${beer.volume(volumeOf(format))}`
