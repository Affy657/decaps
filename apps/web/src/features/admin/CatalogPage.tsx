import { Screen } from '@/features/friends/Screen'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { entryPath } from './adminPaths'
import { ChooseEntry } from './ChooseEntry'
import { useAdminTexts } from './useAdminTexts'

export function CatalogPage() {
  const admin = useAdminTexts()
  return (
    <Screen title={admin.correctOne} onBack={useGoBack(PATHS.reviews)}>
      <ChooseEntry except={null} pathOf={({ id }) => entryPath(id)} />
    </Screen>
  )
}
