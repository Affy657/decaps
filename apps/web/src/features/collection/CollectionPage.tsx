import { OutageScreen } from '@/features/outage/OutageScreen'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { RisingNumber } from '@/shared/components/CountingNumber/RisingNumber'
import { useTexts } from '@/shared/i18n/useTexts'
import { FromMemory } from '@/shared/page/FromMemory'
import { ArrangedBeers } from './ArrangedBeers'
import { CollectionHeader } from './CollectionHeader'
import styles from './CollectionPage.module.css'
import { EmptyCollection } from './EmptyCollection'
import { LoadingCollection } from './LoadingCollection'
import { FoamOverflow } from './overflow/FoamOverflow'
import { useCollection } from './useCollection'

function CollectionScreen() {
  const texts = useTexts()
  const { collection, readAt, problem, retry } = useCollection()
  if (collection === undefined && problem !== null) {
    return <OutageScreen problem={problem} onRetry={retry} />
  }
  if (collection === undefined) {
    return (
      <LoadingCollection
        header={{ title: texts.collection.loadingTitle }}
        text={texts.collection.loadingText}
      />
    )
  }
  const notice = problem && <FromMemory problem={problem} readAt={readAt} onRetry={retry} />
  if (collection.beers.length === 0) {
    return (
      <>
        <CollectionHeader title={texts.collection.beers(0)} />
        <div className={styles.content}>
          {notice}
          <EmptyCollection />
        </div>
      </>
    )
  }
  const beerCount = collection.beers.length
  const title = texts.collection.beers(beerCount)
  const formatCount = collection.beers.flatMap(({ formats }) => formats).length
  return (
    <FoamOverflow>
      <ArrangedBeers
        beers={collection.beers}
        owner="you"
        notice={notice}
        header={{
          title,
          drawnTitle: (
            <RisingNumber name="beers" value={beerCount} write={texts.collection.beers} />
          ),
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
