import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'

export function useAdminTexts() {
  const { admin: names } = useTexts()
  const { admin } = usePageTexts()
  return { ...names, ...admin }
}
