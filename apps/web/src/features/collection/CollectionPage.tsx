import { OutageScreen } from '@/features/outage/OutageScreen'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { useTexts } from '@/shared/i18n/useTexts'
import { ArrangedBeers } from './ArrangedBeers'
import { CollectionHeader } from './CollectionHeader'
import styles from './CollectionPage.module.css'
import { EmptyCollection } from './EmptyCollection'
import { LoadingCollection } from './LoadingCollection'
import { FoamOverflow } from './overflow/FoamOverflow'
import { useCollection } from './useCollection'

function CollectionScreen() {
  const texts = useTexts()
  const { collection, problem, retry } = useCollection()
  if (collection === undefined && problem !== null) {
    return <OutageScreen problem={problem} onRetry={retry} />
  }
  if (collection === undefined) {
    return (
      <>
        <CollectionHeader title={texts.collection.loadingTitle} />
        <div className={styles.content}>
          <LoadingCollection text={texts.collection.loadingText} />
        </div>
      </>
    )
  }
  if (collection.beers.length === 0) {
    return (
      <>
        <CollectionHeader title={texts.collection.beers(0)} />
        <div className={styles.content}>
          <EmptyCollection />
        </div>
      </>
    )
  }
  const formatCount = collection.beers.flatMap(({ formats }) => formats).length
  return (
    <FoamOverflow>
      <ArrangedBeers
        beers={collection.beers}
        owner="you"
        header={{
          title: texts.collection.beers(collection.beers.length),
          detail: texts.collection.formats(formatCount),
        }}
      />
    </FoamOverflow>
  )
}

export function CollectionPage() {
  return (
    <main>
      <Bubbles moving behindPage />
      <CollectionScreen />
    </main>
  )
}
