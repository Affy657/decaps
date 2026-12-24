import { FORMAT_KINDS, volumeOf, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'

export function useFormatName(): (format: BeerFormat) => string {
  const { admin, beer } = useTexts()
  return (format) =>
    admin.formatName(beer.formatKinds[FORMAT_KINDS[format]], beer.volume(volumeOf(format)))
}
