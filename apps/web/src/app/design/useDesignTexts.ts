import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'

export function useDesignTexts() {
  const { design } = usePageTexts()
  return { ...useTexts(), design }
}
