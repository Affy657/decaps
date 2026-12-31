import { isWayOutDue } from '@/features/account/embeddedBrowser'
import { loadPageTexts, type PageTexts } from '@/shared/i18n/pageTexts'

export async function loadWayOut(): Promise<PageTexts | null> {
  if (!isWayOutDue()) return null
  try {
    return await loadPageTexts()
  } catch {
    return null
  }
}
