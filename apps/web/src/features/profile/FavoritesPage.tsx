import { Navigate } from 'react-router'
import { CollectionHeader } from '@/features/collection/CollectionHeader'
import type { Collection } from '@/features/collection/collectedBeer'
import { LoadingCollection } from '@/features/collection/LoadingCollection'
import { useCollection } from '@/features/collection/useCollection'
import { OutageScreen } from '@/features/outage/OutageScreen'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { ChooseFavorites } from './ChooseFavorites'
import styles from './FavoritesPage.module.css'
import { GhostFavorites } from './GhostFavorites'

type FavoritesScreenProps = {
  readonly collection: Collection | undefined
  readonly problem: ReturnType<typeof useCollection>['problem']
  readonly onRetry: () => void
}

function FavoritesScreen({ collection, problem, onRetry }: FavoritesScreenProps) {
  const texts = useTexts()
  const goBack = useGoBack(PATHS.profile)
  if (collection !== undefined) return <ChooseFavorites collection={collection} onBack={goBack} />
  const header = { title: texts.favorites.title, onBack: goBack }
  if (problem === null) {
    return (
      <>
        <LoadingCollection header={header} text={texts.collection.loadingText} />
        <GhostFavorites />
      </>
    )
  }
  return (
    <>
      <CollectionHeader {...header} />
      <OutageScreen problem={problem} onRetry={onRetry} />
    </>
  )
}

export function FavoritesPage() {
  const { collection, problem, retry } = useCollection()
  if (collection?.beers.length === 0) return <Navigate to={PATHS.profile} replace />
  return (
    <main className={styles.page}>
      <Bubbles moving behindPage />
      <FavoritesScreen collection={collection} problem={problem} onRetry={retry} />
    </main>
  )
}
