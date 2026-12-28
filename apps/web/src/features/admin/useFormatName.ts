import { FORMAT_KINDS, volumeOf, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { useAdminTexts } from './useAdminTexts'

export function useFormatName(): (format: BeerFormat) => string {
  const { beer } = useTexts()
  const admin = useAdminTexts()
  return (format) =>
    admin.formatName(beer.formatKinds[FORMAT_KINDS[format]], beer.volume(volumeOf(format)))
}
