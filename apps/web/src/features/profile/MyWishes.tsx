import { useWishes } from '@/features/collection/useWishes'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { PanelRow } from './PanelRow'

export function MyWishes() {
  const { collection, wishes } = useTexts()
  const { data: wished = [] } = useWishes()
  return (
    <PanelRow to={PATHS.wishes} title={wishes.title}>
      {wished.length > 0 && <span>{collection.beers(wished.length)}</span>}
    </PanelRow>
  )
}
