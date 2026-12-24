import { Screen } from '@/features/friends/Screen'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { entryPath } from './adminPaths'
import { ChooseEntry } from './ChooseEntry'

export function CatalogPage() {
  const { admin } = useTexts()
  return (
    <Screen title={admin.correctOne} onBack={useGoBack(PATHS.reviews)}>
      <ChooseEntry except={null} pathOf={({ id }) => entryPath(id)} />
    </Screen>
  )
}
