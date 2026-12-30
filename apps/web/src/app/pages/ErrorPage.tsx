import { useTexts } from '@/shared/i18n/useTexts'
import { BrokenPage } from './BrokenPage'

export function ErrorPage() {
  return <BrokenPage texts={useTexts().outage} />
}
