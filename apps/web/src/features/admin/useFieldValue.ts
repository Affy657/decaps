import type { CatalogField } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { capitalized } from '@/shared/capitalized'
import { useAdminTexts } from './useAdminTexts'

function nameOf(names: Readonly<Record<string, string>>, code: string): string {
  const known = Object.entries(names).find(([key]) => key.toLowerCase() === code.toLowerCase())
  return known === undefined ? code : capitalized(known[1])
}

export function useFieldValue(field: CatalogField): (value: string | number | null) => string {
  const { beer } = useTexts()
  const admin = useAdminTexts()
  return (value) => {
    if (value === null) return admin.unknown
    if (field === 'style') return nameOf(beer.styles, String(value))
    if (field === 'color') return nameOf(beer.colors, String(value))
    if (field === 'alcoholByVolume') return beer.alcohol(Number(value))
    return String(value)
  }
}
